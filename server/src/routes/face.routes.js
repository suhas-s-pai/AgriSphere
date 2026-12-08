import { Router } from 'express';
import crypto from 'crypto';
import { z } from 'zod';
import { authenticateToken } from '../middleware/auth.js';
import { createRateLimiter } from '../middleware/rateLimit.js';
import { checkFaceSessionStatus } from '../middleware/faceSession.js';
import { getFaceAuthConfig } from '../config/faceConfig.js';
import {
  calculateEuclideanDistance,
  decryptDescriptor,
  encryptDescriptor,
  issueFaceSessionToken,
  issueFaceVerificationToken,
  validateDescriptor,
  validateLivenessEvidence,
  verifyFaceVerificationToken,
} from '../services/faceCryptoService.js';
import {
  createChallenge,
  getChallengeById,
  getEnrollmentByFarmerId,
  isTokenJtiConsumed,
  logAuditEvent,
  markChallengeStatus,
  markProfileCompletedAndEnrolled,
  markTokenJtiConsumed,
  saveEnrollment,
} from '../services/faceAuthRepository.js';

const router = Router();

router.use(authenticateToken);

const challengeLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 20,
  keyPrefix: 'face-challenge',
  message: 'Too many liveness challenge requests. Please wait a minute.',
});

const biometricLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 15,
  keyPrefix: 'face-biometric',
  message: 'Too many face authentication attempts. Please wait a minute before retrying.',
});

function requireFaceConfig(_req, res, next) {
  const cfg = getFaceAuthConfig();
  if (!cfg.isConfigured) {
    return res.status(503).json({
      status: 'error',
      code: 'FACE_AUTH_NOT_CONFIGURED',
      message:
        'Face authentication encryption keys are not configured on the server. Set DESCRIPTOR_ENCRYPTION_KEY and FACE_TOKEN_SECRET in server/.env.',
    });
  }
  return next();
}

const livenessEvidenceSchema = z.object({
  baselineYaw: z.number().finite(),
  peakYaw: z.number().finite(),
  samplesCount: z.number().int().min(1).max(200),
  durationMs: z.number().finite().min(0).max(120_000),
  faceCountSeries: z.array(z.number().int()).optional(),
});

const enrollSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(100).optional(),
  challengeId: z.string().min(1, 'Liveness challenge ID is required.'),
  descriptor: z.array(z.number().finite()).length(128, 'Face descriptor must contain 128 values.'),
  livenessEvidence: livenessEvidenceSchema,
  qualityScore: z.number().min(0).max(1).optional(),
  consentAccepted: z.literal(true, {
    errorMap: () => ({ message: 'Biometric enrollment consent is required.' }),
  }),
  reenroll: z.boolean().optional(),
});

const verifySchema = z.object({
  challengeId: z.string().min(1, 'Liveness challenge ID is required.'),
  descriptor: z.array(z.number().finite()).length(128, 'Face descriptor must contain 128 values.'),
  livenessEvidence: livenessEvidenceSchema,
});

const consumeTokenSchema = z.object({
  verificationToken: z.string().min(10, 'Verification token is required.'),
});

async function validateAndConsumeChallenge({ challengeId, farmerId, livenessEvidence }) {
  const challenge = await getChallengeById(challengeId, farmerId);
  if (!challenge) {
    return { ok: false, statusCode: 404, code: 'CHALLENGE_NOT_FOUND', message: 'Liveness challenge not found.' };
  }

  if (challenge.farmer_id !== farmerId) {
    await logAuditEvent({
      farmerId,
      eventType: 'challenge_ownership_mismatch',
      result: 'blocked',
      metadata: { challengeId },
    });
    return { ok: false, statusCode: 403, code: 'CHALLENGE_FORBIDDEN', message: 'Challenge does not belong to this farmer.' };
  }

  if (challenge.challenge_status !== 'pending') {
    await logAuditEvent({
      farmerId,
      eventType: 'challenge_replay_attempt',
      result: 'blocked',
      metadata: { challengeId, status: challenge.challenge_status },
    });
    return { ok: false, statusCode: 409, code: 'CHALLENGE_ALREADY_USED', message: 'Liveness challenge has already been used.' };
  }

  if (new Date(challenge.expires_at).getTime() <= Date.now()) {
    await markChallengeStatus(challengeId, farmerId, 'expired');
    return { ok: false, statusCode: 410, code: 'CHALLENGE_EXPIRED', message: 'Liveness challenge expired. Please start a new challenge.' };
  }

  const livenessCheck = validateLivenessEvidence(challenge.challenge_type, livenessEvidence);
  if (!livenessCheck.valid) {
    await markChallengeStatus(challengeId, farmerId, 'failed');
    await logAuditEvent({
      farmerId,
      eventType: 'liveness_failed',
      result: 'failure',
      metadata: { challengeId, challengeType: challenge.challenge_type, reason: livenessCheck.reason },
    });
    return { ok: false, statusCode: 400, code: 'LIVENESS_FAILED', message: livenessCheck.reason };
  }

  await markChallengeStatus(challengeId, farmerId, 'consumed');
  return { ok: true, challenge, yawDelta: livenessCheck.yawDelta };
}

/**
 * GET /api/v1/face/status
 */
router.get('/status', async (req, res) => {
  try {
    const cfg = getFaceAuthConfig();
    const enrollment = await getEnrollmentByFarmerId(req.user.id);
    const faceVerifiedForSession = checkFaceSessionStatus(req);

    return res.status(200).json({
      status: 'success',
      data: {
        configured: cfg.isConfigured,
        enrolled: Boolean(enrollment),
        modelVersion: enrollment?.model_version || cfg.modelVersion,
        enrolledAt: enrollment?.created_at || null,
        faceVerifiedForSession,
      },
    });
  } catch (error) {
    console.error('[FACE STATUS ERROR]', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to retrieve face enrollment status.',
    });
  }
});

/**
 * POST /api/v1/face/challenge
 * Generate an unpredictable single-use head-movement challenge (look_left / look_right).
 */
router.post('/challenge', challengeLimiter, requireFaceConfig, async (req, res) => {
  try {
    const cfg = getFaceAuthConfig();
    const pool = cfg.challengePool;
    const randomIdx = crypto.randomInt(0, pool.length);
    const challengeType = pool[randomIdx];
    const challengeNonce = crypto.randomBytes(24).toString('hex');
    const expiresAt = new Date(Date.now() + cfg.challengeTtlSeconds * 1000).toISOString();

    const session = await createChallenge({
      farmerId: req.user.id,
      challengeType,
      challengeNonce,
      expiresAt,
    });

    await logAuditEvent({
      farmerId: req.user.id,
      eventType: 'challenge_issued',
      result: 'success',
      metadata: { challengeId: session.id, challengeType },
    });

    return res.status(201).json({
      status: 'success',
      data: {
        challengeId: session.id,
        challengeType: session.challenge_type,
        expiresAt: session.expires_at,
        ttlSeconds: cfg.challengeTtlSeconds,
      },
    });
  } catch (error) {
    console.error('[FACE CHALLENGE ERROR]', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to create liveness challenge.',
    });
  }
});

/**
 * POST /api/v1/face/enroll
 * Combined profile completion + encrypted face template enrollment.
 * Requires valid liveness challenge + single-face 128-d descriptor + consent.
 */
router.post('/enroll', biometricLimiter, requireFaceConfig, async (req, res) => {
  try {
    const parsed = enrollSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({
        status: 'error',
        message: parsed.error.issues[0]?.message || 'Invalid face enrollment payload.',
      });
    }

    const { fullName, challengeId, descriptor, livenessEvidence, qualityScore, reenroll } = parsed.data;
    const cfg = getFaceAuthConfig();

    const existingEnrollment = await getEnrollmentByFarmerId(req.user.id);
    if (existingEnrollment && !reenroll) {
      return res.status(409).json({
        status: 'error',
        code: 'FACE_ALREADY_ENROLLED',
        message: 'Face authentication is already enrolled for this account.',
      });
    }

    const descCheck = validateDescriptor(descriptor);
    if (!descCheck.valid) {
      return res.status(400).json({
        status: 'error',
        code: 'INVALID_DESCRIPTOR',
        message: descCheck.reason,
      });
    }

    const challengeResult = await validateAndConsumeChallenge({
      challengeId,
      farmerId: req.user.id,
      livenessEvidence,
    });
    if (!challengeResult.ok) {
      return res.status(challengeResult.statusCode).json({
        status: 'error',
        code: challengeResult.code,
        message: challengeResult.message,
      });
    }

    const encryptedTemplate = encryptDescriptor(descriptor, cfg.encryptionKeyHex);

    await saveEnrollment({
      farmerId: req.user.id,
      encryptedTemplate,
      modelVersion: cfg.modelVersion,
      qualityScore: qualityScore ?? null,
      allowOverwrite: Boolean(reenroll),
    });

    const updatedUser = await markProfileCompletedAndEnrolled(
      req.user.id,
      {
        fullName: fullName || req.user.full_name,
      },
      req.supabaseAccessToken
    );

    const { sessionToken, expiresAt: sessionExpiresAt } = issueFaceSessionToken({
      farmerId: req.user.id,
      secret: cfg.tokenSecret,
      ttlSeconds: cfg.sessionTtlSeconds,
    });

    await logAuditEvent({
      farmerId: req.user.id,
      eventType: reenroll ? 'reenroll_success' : 'enroll_success',
      result: 'success',
      metadata: {
        modelVersion: cfg.modelVersion,
        yawDelta: challengeResult.yawDelta,
      },
    });

    return res.status(201).json({
      status: 'success',
      message: 'Farmer profile and face enrollment completed successfully.',
      data: {
        enrolled: true,
        profileCompleted: true,
        faceVerifiedForSession: true,
        faceSessionToken: sessionToken,
        sessionExpiresAt,
        user: updatedUser ? { ...updatedUser, password_hash: undefined } : undefined,
      },
    });
  } catch (error) {
    console.error('[FACE ENROLL ERROR]', error);
    return res.status(error.statusCode || 500).json({
      status: 'error',
      code: error.code || 'FACE_ENROLL_FAILED',
      message: error.statusCode ? error.message : 'Failed to save face enrollment.',
    });
  }
});

/**
 * POST /api/v1/face/verify
 * Verify live face descriptor + liveness challenge against AES-256-GCM encrypted template.
 * Returns a short-lived (90s), single-use verificationToken.
 */
router.post('/verify', biometricLimiter, requireFaceConfig, async (req, res) => {
  try {
    const parsed = verifySchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({
        status: 'error',
        message: parsed.error.issues[0]?.message || 'Invalid verification payload.',
      });
    }

    const { challengeId, descriptor, livenessEvidence } = parsed.data;
    const cfg = getFaceAuthConfig();

    const enrollment = await getEnrollmentByFarmerId(req.user.id);
    if (!enrollment) {
      return res.status(404).json({
        status: 'error',
        code: 'FACE_NOT_ENROLLED',
        message: 'No enrolled face profile found for this account.',
      });
    }

    const descCheck = validateDescriptor(descriptor);
    if (!descCheck.valid) {
      return res.status(400).json({
        status: 'error',
        code: 'INVALID_DESCRIPTOR',
        message: descCheck.reason,
      });
    }

    const challengeResult = await validateAndConsumeChallenge({
      challengeId,
      farmerId: req.user.id,
      livenessEvidence,
    });
    if (!challengeResult.ok) {
      return res.status(challengeResult.statusCode).json({
        status: 'error',
        code: challengeResult.code,
        message: challengeResult.message,
      });
    }

    const enrolledDescriptor = decryptDescriptor(
      enrollment.encrypted_template,
      cfg.encryptionKeyHex
    );

    const distance = calculateEuclideanDistance(descriptor, enrolledDescriptor);
    const matched = distance <= cfg.matchThreshold;

    await logAuditEvent({
      farmerId: req.user.id,
      eventType: matched ? 'verify_success' : 'verify_failed',
      result: matched ? 'success' : 'failure',
      metadata: {
        distance: Number(distance.toFixed(4)),
        threshold: cfg.matchThreshold,
        yawDelta: challengeResult.yawDelta,
      },
    });

    if (!matched) {
      return res.status(401).json({
        status: 'error',
        code: 'FACE_MISMATCH',
        message: 'Face does not match the enrolled profile.',
        data: {
          matched: false,
        },
      });
    }

    const { token: verificationToken, expiresAt } = issueFaceVerificationToken({
      farmerId: req.user.id,
      challengeId,
      secret: cfg.tokenSecret,
      ttlSeconds: cfg.tokenTtlSeconds,
    });

    return res.status(200).json({
      status: 'success',
      message: 'Face verification successful.',
      data: {
        matched: true,
        verificationToken,
        expiresAt,
        ttlSeconds: cfg.tokenTtlSeconds,
      },
    });
  } catch (error) {
    console.error('[FACE VERIFY ERROR]', error);
    return res.status(500).json({
      status: 'error',
      message: 'Face verification failed due to a server error.',
    });
  }
});

/**
 * POST /api/v1/face/token/consume
 * Single-use consumption of the 90s verificationToken, exchanging it for a session-bound faceSessionToken.
 */
router.post('/token/consume', requireFaceConfig, async (req, res) => {
  try {
    const parsed = consumeTokenSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({
        status: 'error',
        message: parsed.error.issues[0]?.message || 'Verification token is required.',
      });
    }

    const cfg = getFaceAuthConfig();
    const { verificationToken } = parsed.data;

    let payload;
    try {
      payload = verifyFaceVerificationToken(verificationToken, {
        expectedFarmerId: req.user.id,
        secret: cfg.tokenSecret,
      });
    } catch (err) {
      await logAuditEvent({
        farmerId: req.user.id,
        eventType: 'token_consume_rejected',
        result: 'blocked',
        metadata: { reason: err.message },
      });
      return res.status(401).json({
        status: 'error',
        code: err.code || 'FACE_TOKEN_INVALID',
        message: err.message || 'Invalid or expired face verification token.',
      });
    }

    if (isTokenJtiConsumed(payload.jti)) {
      await logAuditEvent({
        farmerId: req.user.id,
        eventType: 'token_replay_blocked',
        result: 'blocked',
        metadata: { jti: payload.jti },
      });
      return res.status(409).json({
        status: 'error',
        code: 'FACE_TOKEN_REUSED',
        message: 'Face verification token has already been used.',
      });
    }

    markTokenJtiConsumed(payload.jti, new Date(payload.exp * 1000).toISOString());

    const { sessionToken, expiresAt } = issueFaceSessionToken({
      farmerId: req.user.id,
      secret: cfg.tokenSecret,
      ttlSeconds: cfg.sessionTtlSeconds,
    });

    await logAuditEvent({
      farmerId: req.user.id,
      eventType: 'token_consumed',
      result: 'success',
      metadata: { jti: payload.jti },
    });

    return res.status(200).json({
      status: 'success',
      message: 'Face verification session activated.',
      data: {
        faceVerifiedForSession: true,
        faceSessionToken: sessionToken,
        expiresAt,
      },
    });
  } catch (error) {
    console.error('[FACE TOKEN CONSUME ERROR]', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to validate verification token.',
    });
  }
});

export default router;
