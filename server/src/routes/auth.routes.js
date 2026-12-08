import { Router } from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import marketplaceStore from '../db/marketplaceStore.js';
import {
  generateToken,
  authenticateToken,
  authenticateSupabaseGoogleToken,
} from '../middleware/auth.js';
import { checkFaceSessionStatus } from '../middleware/faceSession.js';
import { getEnrollmentByFarmerId } from '../services/faceAuthRepository.js';
import { listFieldsForFarmer } from '../services/fieldRepository.js';
import { getSupabaseClientForRequest } from '../config/supabase.js';
import { getEmailConfig, sendPasswordResetEmail } from '../services/emailService.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function syncFarmerRoleIfHasFields(user, fields, accessToken = null) {
  if (user && Array.isArray(fields) && fields.length > 0 && (!user.role || user.role === 'buyer')) {
    const now = new Date().toISOString();
    user.role = 'farmer';
    user.updated_at = now;
    marketplaceStore.persist();
    const dbClient = getSupabaseClientForRequest(accessToken);
    if (dbClient && UUID_REGEX.test(String(user.id || ''))) {
      try {
        await dbClient
          .from('profiles')
          .update({ role: 'farmer', updated_at: now })
          .eq('id', user.id);
      } catch {
        // non-critical profile role sync fallback
      }
    }
  }
}

const router = Router();

function isLegacyPasswordAuthEnabled() {
  return process.env.ALLOW_LEGACY_PASSWORD_AUTH === 'true';
}

function legacyPasswordDisabledResponse(res) {
  return res.status(410).json({
    status: 'error',
    code: 'PASSWORD_AUTH_DISABLED',
    message:
      'Email/password authentication has been retired. Please continue with Google using your verified email address.',
  });
}

function sanitizeUser(user) {
  if (!user) return null;
  const safeUser = { ...user };
  delete safeUser.password_hash;
  return safeUser;
}

const onboardingSchema = z.object({
  accountType: z.enum(['farmer', 'buyer', 'shop', 'fpo'], {
    errorMap: () => ({ message: 'Please select Farmer, Buyer, Shop, or FPO.' }),
  }),
  district: z.string().trim().min(2).max(100).optional(),
  state: z.string().trim().min(2).max(100).optional(),
  pincode: z.string().trim().max(10).optional(),
  mobile_number: z.string().trim().max(20).optional(),
  business_name: z.string().trim().max(150).optional(),
  address: z.string().trim().max(300).optional(),
  village: z.string().trim().max(100).optional(),
  taluk: z.string().trim().max(100).optional(),
  gstin: z.string().trim().max(30).optional(),
});

async function safeListFieldsForAuthSession(userId, accessToken) {
  try {
    return await listFieldsForFarmer(userId, accessToken);
  } catch (err) {
    console.warn('[AUTH SESSION FIELDS FALLBACK]', err?.code || '', err?.message || err);
    try {
      return await listFieldsForFarmer(userId, null);
    } catch {
      return [];
    }
  }
}

/**
 * POST /api/v1/auth/google/session
 * Verifies the Supabase Google OAuth access token via Supabase Auth getUser(),
 * matches existing accounts by normalized verified email (or creates a new profile once),
 * and returns the AgriSphere user, sellerProfile, and onboarding status.
 */
router.post('/google/session', authenticateSupabaseGoogleToken, async (req, res) => {
  try {
    const enrollment = await getEnrollmentByFarmerId(req.user.id);
    const fields = await safeListFieldsForAuthSession(req.user.id, req.supabaseAccessToken);
    await syncFarmerRoleIfHasFields(req.user, fields, req.supabaseAccessToken);
    const faceEnrolled = Boolean(enrollment);
    const profileCompleted = Boolean(
      req.user.profile_completed ||
        (req.user.onboarding_completed && faceEnrolled) ||
        (faceEnrolled && req.user.full_name)
    );
    const faceVerifiedForSession = checkFaceSessionStatus(req);
    const needsCombinedOnboarding = Boolean(
      !faceEnrolled && (req.authNeedsOnboarding || !profileCompleted)
    );

    return res.status(200).json({
      status: 'success',
      message: req.authNeedsOnboarding
        ? 'Google sign-in verified. Please complete your farmer profile and face enrollment.'
        : 'Google sign-in verified successfully.',
      data: {
        user: sanitizeUser(req.user),
        sellerProfile: req.sellerProfile || null,
        needsOnboarding: Boolean(req.authNeedsOnboarding),
        needsCombinedOnboarding,
        needsFaceEnrollment: !faceEnrolled,
        profileCompleted,
        faceEnrolled,
        fieldCount: fields.length,
        faceVerifiedForSession,
      },
    });
  } catch (error) {
    console.error('[GOOGLE SESSION ERROR]', error?.code || '', error?.message || error);
    return res.status(error?.statusCode || 500).json({
      status: 'error',
      code: error?.code || 'GOOGLE_SESSION_ERROR',
      message: error?.message || 'Failed to restore user session and registered fields.',
    });
  }
});

/**
 * POST /api/v1/auth/onboarding
 * First-time account setup for new Google OAuth users to choose Farmer, Buyer, Shop, or FPO.
 */
router.post('/onboarding', authenticateToken, (req, res) => {
  try {
    const parsed = onboardingSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({
        status: 'error',
        message: parsed.error.issues[0]?.message || 'Invalid onboarding details.',
      });
    }

    const result = marketplaceStore.completeGoogleOnboarding(req.user.id, parsed.data);

    return res.status(200).json({
      status: 'success',
      message: 'Account setup completed successfully.',
      data: {
        user: sanitizeUser(result.user),
        sellerProfile: result.sellerProfile || null,
        needsOnboarding: false,
      },
    });
  } catch (error) {
    console.error('[AUTH ONBOARDING ERROR]', error);
    return res.status(error.statusCode || 500).json({
      status: 'error',
      message: error.statusCode ? error.message : 'Failed to complete account setup.',
    });
  }
});

/**
 * POST /api/v1/auth/logout
 * Server-side logout acknowledgement (Supabase session revocation occurs client-side)
 */
router.post('/logout', (_req, res) => {
  return res.status(200).json({
    status: 'success',
    message: 'Signed out successfully.',
  });
});

/**
 * GET /api/v1/auth/me
 * Retrieve the current authenticated user & seller profile
 */
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const enrollment = await getEnrollmentByFarmerId(req.user.id);
    const fields = await safeListFieldsForAuthSession(req.user.id, req.supabaseAccessToken);
    await syncFarmerRoleIfHasFields(req.user, fields, req.supabaseAccessToken);
    const faceEnrolled = Boolean(enrollment);
    const profileCompleted = Boolean(
      req.user.profile_completed ||
        (req.user.onboarding_completed && faceEnrolled) ||
        (faceEnrolled && req.user.full_name)
    );
    const faceVerifiedForSession = checkFaceSessionStatus(req);
    const needsCombinedOnboarding = Boolean(
      !faceEnrolled && (req.authNeedsOnboarding || !profileCompleted)
    );

    return res.status(200).json({
      status: 'success',
      data: {
        user: sanitizeUser(req.user),
        sellerProfile: req.sellerProfile || null,
        needsOnboarding: Boolean(req.authNeedsOnboarding),
        needsCombinedOnboarding,
        needsFaceEnrollment: !faceEnrolled,
        profileCompleted,
        faceEnrolled,
        fieldCount: fields.length,
        faceVerifiedForSession,
      },
    });
  } catch (error) {
    console.error('[GET ME ERROR]', error?.code || '', error?.message || error);
    return res.status(error?.statusCode || 500).json({
      status: 'error',
      code: error?.code || 'AUTH_ME_ERROR',
      message: error?.message || 'Failed to load user profile and registered fields.',
    });
  }
});

/**
 * POST /api/v1/auth/upgrade-to-seller
 * Upgrade an existing buyer account to Farmer, Shop, or FPO seller
 */
router.post('/upgrade-to-seller', authenticateToken, (req, res) => {
  try {
    const existingSeller = marketplaceStore.findSellerProfileByUserId(req.user.id);
    if (existingSeller) {
      return res.status(400).json({
        status: 'error',
        message: 'You already have an active seller profile.',
        data: { sellerProfile: existingSeller },
      });
    }

    const {
      seller_type = 'farmer',
      business_name,
      contact_number,
      address,
      village,
      taluk,
      district,
      state,
      pincode,
      gstin,
    } = req.body;

    if (!business_name || !contact_number || !address || !district || !pincode) {
      return res.status(400).json({
        status: 'error',
        message: 'Business/Farm name, contact number, address, district, and pincode are required.',
      });
    }

    if (req.user.role !== 'admin') {
      req.user.role = seller_type;
    }
    req.user.onboarding_completed = true;
    req.user.updated_at = new Date().toISOString();
    marketplaceStore.persist();

    const sellerProfile = marketplaceStore.createSellerProfile({
      user_id: req.user.id,
      seller_type,
      business_name,
      contact_number,
      email: req.user.email,
      address,
      village,
      taluk,
      district,
      state: state || 'Karnataka',
      pincode,
      gstin: gstin || null,
      verification_status: 'pending',
      is_verified_badge: false,
    });

    return res.status(201).json({
      status: 'success',
      message: 'Upgraded to seller successfully! Verification is pending.',
      data: {
        user: sanitizeUser(req.user),
        sellerProfile,
      },
    });
  } catch (error) {
    console.error('[UPGRADE SELLER ERROR]', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to create seller profile.',
    });
  }
});

// ============================================================================
// LEGACY PASSWORD ENDPOINTS (Safely disabled by default; accounts preserved)
// Enable only during emergency phased migration via ALLOW_LEGACY_PASSWORD_AUTH=true
// ============================================================================

router.post('/register', async (req, res) => {
  if (!isLegacyPasswordAuthEnabled()) {
    return legacyPasswordDisabledResponse(res);
  }

  try {
    const {
      full_name,
      email,
      mobile_number,
      password,
      role = 'buyer',
      district = 'Belagavi',
      state = 'Karnataka',
      pincode,
      business_name,
      seller_type,
      address,
      village,
      taluk,
      gstin,
    } = req.body;

    if (!full_name || !password || (!email && !mobile_number)) {
      return res.status(400).json({
        status: 'error',
        message: 'Full name, password, and at least an email or mobile number are required.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        status: 'error',
        message: 'Password must be at least 6 characters long.',
      });
    }

    const existing =
      (email && marketplaceStore.findUserByEmailOrPhone(email)) ||
      (mobile_number && marketplaceStore.findUserByEmailOrPhone(mobile_number));

    if (existing) {
      return res.status(409).json({
        status: 'error',
        message: 'An account with this email or mobile number already exists.',
      });
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const user = marketplaceStore.createUser({
      full_name,
      email,
      mobile_number,
      password_hash,
      role,
      district,
      state,
      pincode,
    });

    let sellerProfile = null;
    const isSellerRole = ['farmer', 'shop', 'fpo', 'supplier'].includes(role);
    if (isSellerRole) {
      sellerProfile = marketplaceStore.createSellerProfile({
        user_id: user.id,
        seller_type: seller_type || role,
        business_name: business_name || `${full_name}'s Farm/Store`,
        contact_number: mobile_number || user.mobile_number,
        email: email || user.email,
        address: address || `${village || district}, ${state}`,
        village: village || null,
        taluk: taluk || null,
        district: district || 'Belagavi',
        state: state || 'Karnataka',
        pincode: pincode || '590001',
        gstin: gstin || null,
        verification_status: 'pending',
        is_verified_badge: false,
      });
    }

    const token = generateToken({
      userId: user.id,
      role: user.role,
      email: user.email,
    });

    return res.status(201).json({
      status: 'success',
      message: 'Account registered successfully.',
      data: {
        token,
        user: sanitizeUser(user),
        sellerProfile,
      },
    });
  } catch (error) {
    console.error('[AUTH REGISTER ERROR]', error);
    return res.status(500).json({
      status: 'error',
      message: 'Registration failed due to a server error.',
    });
  }
});

router.post('/login', async (req, res) => {
  if (!isLegacyPasswordAuthEnabled()) {
    return legacyPasswordDisabledResponse(res);
  }

  try {
    const identifier = req.body.identifier || req.body.email || req.body.mobile_number;
    const { password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Email/Mobile number and password are required.',
      });
    }

    const user = marketplaceStore.findUserByEmailOrPhone(identifier);
    if (!user || !user.password_hash) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid credentials or Google sign-in required.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        status: 'error',
        message: 'Incorrect password. Please try again.',
      });
    }

    const sellerProfile = marketplaceStore.findSellerProfileByUserId(user.id);
    const token = generateToken({
      userId: user.id,
      role: user.role,
      email: user.email,
    });

    return res.status(200).json({
      status: 'success',
      message: 'Logged in successfully.',
      data: {
        token,
        user: sanitizeUser(user),
        sellerProfile,
      },
    });
  } catch (error) {
    console.error('[AUTH LOGIN ERROR]', error);
    return res.status(500).json({
      status: 'error',
      message: 'Authentication failed due to a server error.',
    });
  }
});

const RESET_TOKEN_TTL_MINUTES = 30;

const forgotPasswordSchema = z.object({
  email: z
    .string({ required_error: 'Please provide a valid email address.' })
    .trim()
    .toLowerCase()
    .email('Please provide a valid email address.')
    .max(150, 'Email address is too long.'),
});

const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(16, 'Invalid password reset token.'),
    password: z.string().min(6, 'Password must be at least 6 characters long.').max(128),
    confirmPassword: z.string().optional(),
  })
  .refine(
    (data) => data.confirmPassword === undefined || data.password === data.confirmPassword,
    { message: 'Passwords do not match.', path: ['confirmPassword'] }
  );

function validateResetTokenRecord(rawToken) {
  if (!rawToken || typeof rawToken !== 'string' || !/^[a-f0-9]{32,128}$/i.test(rawToken.trim())) {
    return { valid: false, code: 'INVALID_TOKEN', message: 'This password reset link is invalid.' };
  }
  const tokenHash = crypto.createHash('sha256').update(rawToken.trim()).digest('hex');
  const record = marketplaceStore.findPasswordResetTokenByHash(tokenHash);
  if (!record) return { valid: false, code: 'INVALID_TOKEN', message: 'This password reset link is invalid.' };
  if (record.used_at) return { valid: false, code: 'TOKEN_ALREADY_USED', message: 'This password reset link has already been used.' };
  if (new Date(record.expires_at).getTime() <= Date.now()) {
    return { valid: false, code: 'TOKEN_EXPIRED', message: 'This password reset link has expired.' };
  }
  const user = marketplaceStore.findUserById(record.user_id);
  if (!user) return { valid: false, code: 'INVALID_TOKEN', message: 'This password reset link is no longer valid.' };
  return { valid: true, record, user };
}

router.post('/forgot-password', async (req, res) => {
  if (!isLegacyPasswordAuthEnabled()) {
    return legacyPasswordDisabledResponse(res);
  }

  try {
    const parsed = forgotPasswordSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({ status: 'error', message: parsed.error.issues[0]?.message || 'Invalid email.' });
    }
    const cleanEmail = parsed.data.email;
    const emailConfig = getEmailConfig();
    const matchedUser = marketplaceStore.findUserByEmailOrPhone(cleanEmail);
    const user =
      matchedUser && matchedUser.email && matchedUser.email.toLowerCase() === cleanEmail
        ? matchedUser
        : null;

    if (user) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MINUTES * 60 * 1000).toISOString();
      const tokenRecord = marketplaceStore.createPasswordResetToken({ userId: user.id, tokenHash, expiresAt });
      const resetUrl = `${emailConfig.clientUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;
      try {
        await sendPasswordResetEmail({ email: user.email, fullName: user.full_name, resetUrl, expiresInMinutes: RESET_TOKEN_TTL_MINUTES });
      } catch (mailError) {
        marketplaceStore.markPasswordResetTokenUsed(tokenRecord.id);
        throw mailError;
      }
    }

    return res.status(200).json({
      status: 'success',
      message: 'If an account is registered with that email address, password reset instructions have been sent.',
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({
      status: 'error',
      code: error.code || 'FORGOT_PASSWORD_FAILED',
      message: error.statusCode && error.message ? error.message : 'Password reset request failed.',
    });
  }
});

router.post('/validate-reset-token', (req, res) => {
  if (!isLegacyPasswordAuthEnabled()) {
    return legacyPasswordDisabledResponse(res);
  }
  const check = validateResetTokenRecord(req.body?.token);
  if (!check.valid) {
    return res.status(400).json({ status: 'error', code: check.code, message: check.message });
  }
  return res.status(200).json({ status: 'success', data: { valid: true, expiresAt: check.record.expires_at } });
});

router.post('/reset-password', async (req, res) => {
  if (!isLegacyPasswordAuthEnabled()) {
    return legacyPasswordDisabledResponse(res);
  }
  const parsed = resetPasswordSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({ status: 'error', message: parsed.error.issues[0]?.message || 'Invalid submission.' });
  }
  const check = validateResetTokenRecord(parsed.data.token);
  if (!check.valid) {
    return res.status(400).json({ status: 'error', code: check.code, message: check.message });
  }
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(parsed.data.password, salt);
  marketplaceStore.updateUserPassword(check.user.id, passwordHash);
  marketplaceStore.markPasswordResetTokenUsed(check.record.id);
  marketplaceStore.invalidateUserResetTokens(check.user.id);
  return res.status(200).json({ status: 'success', message: 'Password reset successfully.' });
});

export default router;
