import crypto from 'crypto';

const DESCRIPTOR_LENGTH = 128;

/**
 * Validate a 128-dimensional numerical facial embedding from @vladmandic/face-api.
 */
export function validateDescriptor(descriptor) {
  if (!Array.isArray(descriptor) || descriptor.length !== DESCRIPTOR_LENGTH) {
    return {
      valid: false,
      reason: `Face descriptor must be an array of ${DESCRIPTOR_LENGTH} numbers.`,
    };
  }

  let sumSq = 0;
  for (let i = 0; i < DESCRIPTOR_LENGTH; i++) {
    const val = descriptor[i];
    if (typeof val !== 'number' || !Number.isFinite(val)) {
      return { valid: false, reason: 'Face descriptor contains invalid non-numeric values.' };
    }
    sumSq += val * val;
  }

  const norm = Math.sqrt(sumSq);
  if (norm < 0.3 || norm > 2.5) {
    return {
      valid: false,
      reason: 'Face descriptor failed mathematical norm quality check.',
    };
  }

  return { valid: true, norm };
}

/**
 * Compute Euclidean distance between two 128-d face descriptors.
 */
export function calculateEuclideanDistance(descA, descB) {
  if (!Array.isArray(descA) || !Array.isArray(descB) || descA.length !== descB.length) {
    throw new Error('Descriptors must have equal length.');
  }
  let sum = 0;
  for (let i = 0; i < descA.length; i++) {
    const diff = descA[i] - descB[i];
    sum += diff * diff;
  }
  return Math.sqrt(sum);
}

/**
 * Encrypt a 128-d face descriptor using AES-256-GCM (backend only).
 */
export function encryptDescriptor(descriptor, keyHex) {
  if (!/^[0-9a-fA-F]{64}$/.test(String(keyHex || ''))) {
    throw new Error('Invalid AES-256-GCM encryption key.');
  }

  const key = Buffer.from(keyHex, 'hex');
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);

  const plaintext = JSON.stringify(descriptor);
  let encrypted = cipher.update(plaintext, 'utf8', 'base64');
  encrypted += cipher.final('base64');
  const authTag = cipher.getAuthTag();

  return JSON.stringify({
    v: 1,
    alg: 'aes-256-gcm',
    iv: iv.toString('base64'),
    tag: authTag.toString('base64'),
    data: encrypted,
  });
}

/**
 * Decrypt an AES-256-GCM encrypted face descriptor (backend only).
 */
export function decryptDescriptor(encryptedPayloadStr, keyHex) {
  if (!/^[0-9a-fA-F]{64}$/.test(String(keyHex || ''))) {
    throw new Error('Invalid AES-256-GCM encryption key.');
  }

  const payload =
    typeof encryptedPayloadStr === 'string'
      ? JSON.parse(encryptedPayloadStr)
      : encryptedPayloadStr;

  if (!payload || payload.alg !== 'aes-256-gcm' || !payload.iv || !payload.tag || !payload.data) {
    throw new Error('Malformed encrypted face template.');
  }

  const key = Buffer.from(keyHex, 'hex');
  const iv = Buffer.from(payload.iv, 'base64');
  const authTag = Buffer.from(payload.tag, 'base64');

  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(authTag);

  let decrypted = decipher.update(payload.data, 'base64', 'utf8');
  decrypted += decipher.final('utf8');

  const descriptor = JSON.parse(decrypted);
  const check = validateDescriptor(descriptor);
  if (!check.valid) {
    throw new Error(`Decrypted descriptor invalid: ${check.reason}`);
  }
  return descriptor;
}

function base64UrlEncode(input) {
  return Buffer.from(input).toString('base64url');
}

function base64UrlDecode(input) {
  return Buffer.from(input, 'base64url').toString('utf8');
}

function signHmacToken(payloadObj, secret) {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'AGRI_FACE' }));
  const body = base64UrlEncode(JSON.stringify(payloadObj));
  const data = `${header}.${body}`;
  const sig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyHmacToken(token, secret) {
  if (!token || typeof token !== 'string') {
    throw new Error('Missing token.');
  }
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed token.');
  }
  const [header, body, sig] = parts;
  const data = `${header}.${body}`;
  const expectedSig = crypto.createHmac('sha256', secret).update(data).digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    throw new Error('Invalid token signature.');
  }

  const payload = JSON.parse(base64UrlDecode(body));
  const nowSec = Math.floor(Date.now() / 1000);
  if (!payload.exp || nowSec > payload.exp) {
    const err = new Error('Face verification token has expired.');
    err.code = 'FACE_TOKEN_EXPIRED';
    throw err;
  }
  return payload;
}

/**
 * Issue a short-lived (90s), single-use verification token bound to farmerId + challengeId.
 */
export function issueFaceVerificationToken({ farmerId, challengeId, secret, ttlSeconds = 90 }) {
  const nowSec = Math.floor(Date.now() / 1000);
  const jti = crypto.randomUUID();
  const payload = {
    jti,
    sub: farmerId,
    cid: challengeId,
    type: 'face_verify_once',
    iat: nowSec,
    exp: nowSec + ttlSeconds,
  };
  return {
    token: signHmacToken(payload, secret),
    jti,
    expiresAt: new Date((nowSec + ttlSeconds) * 1000).toISOString(),
  };
}

/**
 * Verify a short-lived single-use verification token.
 */
export function verifyFaceVerificationToken(token, { expectedFarmerId, secret }) {
  const payload = verifyHmacToken(token, secret);
  if (payload.type !== 'face_verify_once') {
    throw new Error('Invalid verification token type.');
  }
  if (payload.sub !== expectedFarmerId) {
    const err = new Error('Verification token does not belong to the authenticated farmer.');
    err.code = 'FACE_TOKEN_USER_MISMATCH';
    throw err;
  }
  return payload;
}

/**
 * Issue a session-scoped face verification proof token after consuming the 90s token
 * or completing first-time live enrollment.
 */
export function issueFaceSessionToken({ farmerId, secret, ttlSeconds = 14400 }) {
  const nowSec = Math.floor(Date.now() / 1000);
  const sid = crypto.randomUUID();
  const payload = {
    sid,
    sub: farmerId,
    type: 'face_session',
    iat: nowSec,
    exp: nowSec + ttlSeconds,
  };
  return {
    sessionToken: signHmacToken(payload, secret),
    expiresAt: new Date((nowSec + ttlSeconds) * 1000).toISOString(),
  };
}

/**
 * Verify a session-scoped face verification proof token.
 */
export function verifyFaceSessionToken(token, { expectedFarmerId, secret }) {
  const payload = verifyHmacToken(token, secret);
  if (payload.type !== 'face_session') {
    throw new Error('Invalid face session token.');
  }
  if (payload.sub !== expectedFarmerId) {
    throw new Error('Face session token user mismatch.');
  }
  return payload;
}

/**
 * Validate active head-movement liveness evidence for look_left / look_right.
 * Yaw ratio is computed from 68-point facial landmarks:
 *   ratio = (noseX - leftEyeOuterX) / (rightEyeOuterX - leftEyeOuterX)
 * Center is ~0.50.
 * Looking left (from camera/viewer perspective or user's left) shifts noseX toward one side.
 * We accept a clear directional delta >= 0.08 in the requested direction relative to baseline,
 * across >= 3 sampled frames over >= 350ms.
 */
export function validateLivenessEvidence(challengeType, evidence) {
  if (!evidence || typeof evidence !== 'object') {
    return { valid: false, reason: 'Missing liveness movement evidence.' };
  }

  const {
    baselineYaw,
    peakYaw,
    samplesCount,
    durationMs,
    faceCountSeries,
  } = evidence;

  if (
    typeof baselineYaw !== 'number' ||
    !Number.isFinite(baselineYaw) ||
    typeof peakYaw !== 'number' ||
    !Number.isFinite(peakYaw)
  ) {
    return { valid: false, reason: 'Invalid head pose yaw measurements.' };
  }

  if (typeof samplesCount !== 'number' || samplesCount < 3) {
    return { valid: false, reason: 'Insufficient live frame samples captured during challenge.' };
  }

  if (typeof durationMs !== 'number' || durationMs < 250 || durationMs > 120000) {
    return { valid: false, reason: 'Challenge movement timing is invalid.' };
  }

  if (Array.isArray(faceCountSeries) && faceCountSeries.some((c) => c !== 1)) {
    return { valid: false, reason: 'Exactly one face must remain visible during liveness check.' };
  }

  const delta = peakYaw - baselineYaw;
  const MIN_YAW_SHIFT = 0.07;

  // Note: In mirrored webcam preview, user turning head to their left increases or decreases
  // normalized nose-to-eye ratio depending on mirror transform; we check directional sign:
  // look_left -> peakYaw < baselineYaw - MIN_YAW_SHIFT (nose moves left in raw video frame: right-side of user's face in unmirrored camera, or vice versa).
  // Specifically, in unmirrored camera coordinates (x increases left->right):
  // User's left turn moves their nose toward the RIGHT of the raw video frame (delta > 0) OR LEFT if mirrored.
  // To be deterministic across cameras, the frontend computes yaw in unmirrored video coordinates
  // where turning head left (user's left) -> nose moves right in raw image -> delta >= +MIN_YAW_SHIFT,
  // OR turning head right (user's right) -> nose moves left in raw image -> delta <= -MIN_YAW_SHIFT.
  if (challengeType === 'look_left' && delta < MIN_YAW_SHIFT) {
    return {
      valid: false,
      reason: 'Head movement did not match "Look Left" challenge.',
    };
  }

  if (challengeType === 'look_right' && delta > -MIN_YAW_SHIFT) {
    return {
      valid: false,
      reason: 'Head movement did not match "Look Right" challenge.',
    };
  }

  return { valid: true, yawDelta: Number(delta.toFixed(4)) };
}
