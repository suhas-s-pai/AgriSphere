import jwt from 'jsonwebtoken';
import marketplaceStore from '../db/marketplaceStore.js';
import { supabase, isConfigured, hasServiceRoleKey, getSupabaseClientForRequest } from '../config/supabase.js';

const JWT_SECRET = process.env.JWT_SECRET || 'agrisphere-dev-secret-key-2026';

let customSupabaseAuthVerifier = null;

/**
 * Override Supabase `auth.getUser(token)` in automated tests.
 * Pass null to restore real Supabase client verification.
 */
export function setSupabaseAuthVerifierForTesting(verifierFn) {
  customSupabaseAuthVerifier = verifierFn;
}

export const generateToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
};

/**
 * Inspect JWT header/issuer purely to route verification between Supabase Auth
 * (ES256 / RS256 / Supabase-issued HS256) and legacy AgriSphere HS256 tokens.
 * NEVER trusts decoded claims as authenticated.
 */
function inspectUnverifiedJwtMetadata(token) {
  try {
    const decoded = jwt.decode(token, { complete: true });
    if (!decoded || typeof decoded !== 'object') {
      return { alg: null, iss: null, isSupabaseToken: false };
    }
    const alg = decoded.header?.alg || null;
    const iss = typeof decoded.payload?.iss === 'string' ? decoded.payload.iss : null;
    const isSupabaseIssuer = Boolean(iss && iss.includes('/auth/v1'));
    const isAsymmetricAlg = Boolean(alg && alg !== 'HS256');
    return {
      alg,
      iss,
      isSupabaseToken: isSupabaseIssuer || isAsymmetricAlg,
    };
  } catch {
    return { alg: null, iss: null, isSupabaseToken: false };
  }
}

function isGoogleProviderUser(authUser) {
  const primaryProvider = authUser?.app_metadata?.provider;
  const providers = Array.isArray(authUser?.app_metadata?.providers)
    ? authUser.app_metadata.providers
    : [];
  const identities = Array.isArray(authUser?.identities) ? authUser.identities : [];

  return (
    primaryProvider === 'google' ||
    providers.includes('google') ||
    identities.some((ident) => ident?.provider === 'google')
  );
}

function isEmailVerified(authUser) {
  const identities = Array.isArray(authUser?.identities) ? authUser.identities : [];
  return Boolean(
    authUser?.email_confirmed_at ||
      authUser?.confirmed_at ||
      authUser?.user_metadata?.email_verified === true ||
      authUser?.user_metadata?.email_verified === 'true' ||
      identities.some(
        (ident) =>
          ident?.identity_data?.email_verified === true ||
          ident?.identity_data?.email_verified === 'true'
      )
  );
}

export async function ensureSupabaseProfileExists(user, accessToken = null) {
  const dbClient = getSupabaseClientForRequest(accessToken);
  if (!dbClient || !user) return { ok: true, skipped: true };
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(String(user.id || ''))) {
    const err = new Error('Farmer profile ID is not a valid Supabase UUID.');
    err.statusCode = 400;
    err.code = 'INVALID_FARMER_ID';
    throw err;
  }

  const now = new Date().toISOString();
  const { data: existingProfile, error: fetchErr } = await dbClient
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (fetchErr) {
    const err = new Error(`Unable to verify farmer profile in database: ${fetchErr.message}`);
    err.statusCode = fetchErr.code === '42501' ? 403 : 500;
    err.code = fetchErr.code || 'PROFILE_LOOKUP_FAILED';
    throw err;
  }

  if (existingProfile) {
    return { ok: true, profile: existingProfile };
  }

  const safeRole = ['farmer', 'buyer', 'shop', 'fpo', 'expert', 'admin', 'trader', 'supplier'].includes(
    user.role
  )
    ? user.role
    : 'farmer';

  const { data: insertedProfile, error: insertErr } = await dbClient
    .from('profiles')
    .insert({
      id: user.id,
      full_name: user.full_name || (user.email ? user.email.split('@')[0] : 'AgriSphere Farmer'),
      email: user.email || null,
      avatar_url: user.avatar_url || null,
      auth_provider: 'google',
      profile_completed: Boolean(user.profile_completed),
      face_enrolled: Boolean(user.face_enrolled),
      onboarding_completed: Boolean(user.onboarding_completed),
      role: safeRole,
      district: user.district || null,
      state: user.state || null,
      pincode: user.pincode || null,
      last_login_at: now,
      created_at: now,
      updated_at: now,
    })
    .select()
    .single();

  if (!insertErr && insertedProfile) {
    return { ok: true, profile: insertedProfile, created: true };
  }

  // Handle concurrent insert race cleanly by re-fetching existing profile
  if (insertErr && insertErr.code === '23505') {
    const { data: racedProfile } = await dbClient
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();
    if (racedProfile) {
      return { ok: true, profile: racedProfile };
    }
  }

  // Fallback for pre-07_google_oauth_profiles schemas that only allow ('farmer','expert','admin','trader')
  if (insertErr && (insertErr.code === '23514' || insertErr.code === '42703' || insertErr.code === 'PGRST204')) {
    const legacyRole = ['farmer', 'expert', 'admin', 'trader'].includes(safeRole) ? safeRole : 'farmer';
    const { data: minProfile, error: minErr } = await dbClient
      .from('profiles')
      .insert({
        id: user.id,
        full_name: user.full_name || 'AgriSphere Farmer',
        role: legacyRole,
        district: user.district || null,
        state: user.state || null,
        pincode: user.pincode || null,
        profile_completed: Boolean(user.profile_completed),
        face_enrolled: Boolean(user.face_enrolled),
        created_at: now,
        updated_at: now,
      })
      .select()
      .single();
    if (!minErr && minProfile) {
      return { ok: true, profile: minProfile, created: true };
    }
    if (minErr && (minErr.code === '42703' || minErr.code === 'PGRST204')) {
      const { data: bareProfile, error: bareErr } = await dbClient
        .from('profiles')
        .insert({
          id: user.id,
          full_name: user.full_name || 'AgriSphere Farmer',
          role: legacyRole,
          district: user.district || null,
          state: user.state || null,
          pincode: user.pincode || null,
          created_at: now,
          updated_at: now,
        })
        .select()
        .single();
      if (!bareErr && bareProfile) {
        return { ok: true, profile: bareProfile, created: true };
      }
    }
  }

  const err = new Error(
    `Farmer profile could not be created in public.profiles: ${insertErr?.message || 'Unknown database error'}`
  );
  err.statusCode = insertErr?.code === '42501' ? 403 : 500;
  err.code = insertErr?.code || 'PROFILE_CREATE_FAILED';
  throw err;
}

async function syncSupabaseProfileRow(resolved, accessToken = null) {
  const dbClient = getSupabaseClientForRequest(accessToken);
  if (!dbClient || !resolved?.user) return;
  const { user } = resolved;
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(String(user.id || ''))) return;

  try {
    const now = new Date().toISOString();
    const result = await ensureSupabaseProfileExists(user, accessToken);
    const existingProfile = result?.profile;
    if (existingProfile && !result.created) {
      // Preserve existing database profile data (never overwrite farmer's saved name or completion flags)
      if (existingProfile.full_name) user.full_name = existingProfile.full_name;
      if (existingProfile.role) user.role = existingProfile.role;
      user.profile_completed = Boolean(existingProfile.profile_completed);
      user.face_enrolled = Boolean(existingProfile.face_enrolled);
      if ('onboarding_completed' in existingProfile) {
        user.onboarding_completed = Boolean(existingProfile.onboarding_completed);
      } else if (existingProfile.profile_completed) {
        user.onboarding_completed = true;
      }
      if (existingProfile.district !== undefined) user.district = existingProfile.district;
      if (existingProfile.state !== undefined) user.state = existingProfile.state;
      if (existingProfile.pincode !== undefined) user.pincode = existingProfile.pincode;
      resolved.needsOnboarding = user.onboarding_completed === false;
      marketplaceStore.persist();

      const profilePatch = { updated_at: now };
      if ('avatar_url' in existingProfile) {
        profilePatch.avatar_url = user.avatar_url || existingProfile.avatar_url || null;
      }
      if ('last_login_at' in existingProfile) {
        profilePatch.last_login_at = now;
      }

      await dbClient
        .from('profiles')
        .update(profilePatch)
        .eq('id', user.id);
    }
  } catch (err) {
    console.warn('[SUPABASE PROFILE SYNC SKIPPED]', err?.code || '', err?.message || err);
  }
}

export async function verifySupabaseAccessToken(token) {
  let authUser = null;

  if (customSupabaseAuthVerifier) {
    authUser = await customSupabaseAuthVerifier(token);
  } else if (isConfigured && supabase) {
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user) {
      const meta = inspectUnverifiedJwtMetadata(token);
      console.warn(
        `[AUTH SUPABASE GETUSER FAILED] alg=${meta.alg || 'unknown'} status=${error?.status || 'none'} name=${error?.name || 'none'} message=${error?.message || 'no user returned'}`
      );
      const isUpstreamUnavailable =
        error?.name === 'AuthRetryableFetchError' ||
        error?.status === 0 ||
        (typeof error?.status === 'number' && error.status >= 500);
      if (isUpstreamUnavailable) {
        const err = new Error('Unable to reach Supabase Auth to verify your Google session. Please try again shortly.');
        err.statusCode = 503;
        err.code = 'SUPABASE_AUTH_UNREACHABLE';
        throw err;
      }
      const err = new Error('Invalid or expired Google session token. Please sign in with Google again.');
      err.statusCode = 401;
      err.code = 'SUPABASE_TOKEN_INVALID';
      throw err;
    }
    authUser = data.user;
  } else {
    const err = new Error(
      'Backend Supabase authentication is not configured. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_ANON_KEY) to server/.env and restart the backend.'
    );
    err.statusCode = 503;
    err.code = 'SUPABASE_SERVER_NOT_CONFIGURED';
    throw err;
  }

  if (!authUser) {
    const err = new Error('Invalid or expired Google session token.');
    err.statusCode = 401;
    err.code = 'SUPABASE_TOKEN_INVALID';
    throw err;
  }

  if (!isGoogleProviderUser(authUser)) {
    const err = new Error('Only Google OAuth sign-in is permitted for AgriSphere accounts.');
    err.statusCode = 403;
    err.code = 'PROVIDER_NOT_ALLOWED';
    throw err;
  }

  const email = authUser.email;
  const emailVerified = isEmailVerified(authUser);
  const fullName =
    authUser.user_metadata?.full_name ||
    authUser.user_metadata?.name ||
    (email ? email.split('@')[0] : 'AgriSphere User');
  const avatarUrl =
    authUser.user_metadata?.avatar_url || authUser.user_metadata?.picture || null;

  const resolved = marketplaceStore.resolveOrCreateGoogleUser({
    supabaseAuthId: authUser.id,
    email,
    emailVerified,
    fullName,
    avatarUrl,
  });

  await syncSupabaseProfileRow(resolved, token);
  return {
    ...resolved,
    supabaseAuthUid: authUser.id,
  };
}

async function resolveBearerSession(token, { requireSupabaseAuth = false } = {}) {
  const tokenMeta = inspectUnverifiedJwtMetadata(token);
  const supabaseVerifierAvailable = Boolean(customSupabaseAuthVerifier || (isConfigured && supabase));

  // 1. Always verify with Supabase Auth when required, when token is a Supabase/asymmetric JWT, or when Supabase verifier is active
  if (requireSupabaseAuth || tokenMeta.isSupabaseToken || supabaseVerifierAvailable) {
    try {
      const supabaseResolved = await verifySupabaseAccessToken(token);
      return {
        ...supabaseResolved,
        authProvider: 'google',
      };
    } catch (supabaseErr) {
      // Never pass Supabase/asymmetric tokens or explicit policy/config failures to legacy HS256 jwt.verify
      if (
        requireSupabaseAuth ||
        tokenMeta.isSupabaseToken ||
        supabaseErr?.code === 'SUPABASE_SERVER_NOT_CONFIGURED' ||
        supabaseErr?.code === 'ACCOUNT_MATCH_AMBIGUOUS' ||
        supabaseErr?.code === 'PROVIDER_NOT_ALLOWED' ||
        supabaseErr?.code === 'EMAIL_NOT_VERIFIED' ||
        process.env.ALLOW_LEGACY_JWT_SESSIONS === 'false'
      ) {
        throw supabaseErr;
      }
      // Only genuine pre-migration HS256 AgriSphere tokens may check legacy JWT fallback below
    }
  }

  // 2. Legacy HS256 JWT compatibility for already-authenticated sessions during cutover
  if (process.env.ALLOW_LEGACY_JWT_SESSIONS !== 'false') {
    const decoded = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
    const user = marketplaceStore.findUserById(decoded.userId || decoded.id);
    if (!user) {
      const err = new Error('Invalid session or user no longer exists.');
      err.statusCode = 401;
      throw err;
    }
    return {
      user,
      sellerProfile: marketplaceStore.findSellerProfileByUserId(user.id),
      needsOnboarding: user.onboarding_completed === false,
      authProvider: user.auth_provider || 'legacy',
    };
  }

  const err = new Error('Invalid or expired authentication token.');
  err.statusCode = 401;
  throw err;
}

export const authenticateSupabaseGoogleToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (!token) {
    return res.status(401).json({
      status: 'error',
      code: 'AUTH_TOKEN_MISSING',
      message: 'Google access token is required.',
    });
  }

  try {
    const resolved = await resolveBearerSession(token, { requireSupabaseAuth: true });
    req.user = resolved.user;
    req.sellerProfile = resolved.sellerProfile;
    req.authNeedsOnboarding = Boolean(resolved.needsOnboarding);
    req.authProvider = resolved.authProvider;
    req.supabaseAuthUid = resolved.supabaseAuthUid || null;
    req.supabaseAccessToken = resolved.authProvider === 'google' ? token : null;
    return next();
  } catch (err) {
    const status = err.statusCode || 401;
    console.warn(`[GOOGLE AUTH ERROR] status=${status} code=${err.code || 'AUTH_FAILED'} message=${err.message}`);
    return res.status(status).json({
      status: 'error',
      code: err.code || 'AUTH_TOKEN_INVALID',
      message: err.message || 'Invalid or expired Google session token.',
    });
  }
};

export const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (!token) {
    return res.status(401).json({
      status: 'error',
      message: 'Authentication token is required to access this resource.',
    });
  }

  try {
    const resolved = await resolveBearerSession(token);
    req.user = resolved.user;
    req.sellerProfile = resolved.sellerProfile;
    req.authNeedsOnboarding = Boolean(resolved.needsOnboarding);
    req.authProvider = resolved.authProvider;
    req.supabaseAuthUid = resolved.supabaseAuthUid || null;
    req.supabaseAccessToken = resolved.authProvider === 'google' ? token : null;
    return next();
  } catch (err) {
    const status = err.statusCode || 403;
    console.warn(`[AUTH TOKEN ERROR] status=${status} code=${err.code || 'AUTH_TOKEN_INVALID'} message=${err.message}`);
    return res.status(status).json({
      status: 'error',
      code: err.code || 'AUTH_TOKEN_INVALID',
      message: err.message || 'Invalid or expired authentication token.',
    });
  }
};

export const optionalAuth = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (token) {
    try {
      const resolved = await resolveBearerSession(token);
      req.user = resolved.user;
      req.sellerProfile = resolved.sellerProfile;
      req.authNeedsOnboarding = Boolean(resolved.needsOnboarding);
      req.authProvider = resolved.authProvider;
      req.supabaseAccessToken = resolved.authProvider === 'google' ? token : null;
    } catch {
      // ignore optional auth errors
    }
  }
  return next();
};

export const requireRole = (allowedRoles) => {
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        status: 'error',
        message: 'Authentication required.',
      });
    }

    const userRole = req.user.role;
    const isSeller = ['farmer', 'shop', 'fpo', 'supplier'].includes(userRole);

    const hasRole = roles.includes(userRole) || (roles.includes('seller') && isSeller);

    if (!hasRole && userRole !== 'admin') {
      return res.status(403).json({
        status: 'error',
        message: `Forbidden: This action requires one of the following roles: ${roles.join(', ')}`,
      });
    }

    return next();
  };
};

export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      status: 'error',
      message: 'Access restricted to AgriSphere platform administrators.',
    });
  }
  return next();
};
