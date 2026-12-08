import crypto from 'crypto';
import { supabase, isConfigured, hasServiceRoleKey, getSupabaseClientForRequest } from '../config/supabase.js';
import marketplaceStore from '../db/marketplaceStore.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function canUseSupabaseForUser(userId) {
  return Boolean(
    isConfigured &&
      hasServiceRoleKey &&
      supabase &&
      UUID_REGEX.test(String(userId || ''))
  );
}

function ensureStoreArrays() {
  if (!Array.isArray(marketplaceStore.data.face_enrollments)) {
    marketplaceStore.data.face_enrollments = [];
  }
  if (!Array.isArray(marketplaceStore.data.face_verification_sessions)) {
    marketplaceStore.data.face_verification_sessions = [];
  }
  if (!Array.isArray(marketplaceStore.data.face_auth_audit_logs)) {
    marketplaceStore.data.face_auth_audit_logs = [];
  }
  if (!Array.isArray(marketplaceStore.data.consumed_face_token_jtis)) {
    marketplaceStore.data.consumed_face_token_jtis = [];
  }
}

async function trySupabase(fn) {
  try {
    return await fn();
  } catch (err) {
    console.warn('[FACE AUTH SUPABASE FALLBACK]', err?.message || err);
    return null;
  }
}

export async function getEnrollmentByFarmerId(farmerId) {
  if (canUseSupabaseForUser(farmerId)) {
    const sbRow = await trySupabase(async () => {
      const { data, error } = await supabase
        .from('face_enrollments')
        .select('*')
        .eq('farmer_id', farmerId)
        .eq('enrollment_status', 'active')
        .maybeSingle();
      if (error) throw error;
      return data || null;
    });
    if (sbRow !== null) return sbRow;
  }

  ensureStoreArrays();
  return (
    marketplaceStore.data.face_enrollments.find(
      (e) => e.farmer_id === farmerId && e.enrollment_status === 'active'
    ) || null
  );
}

export async function saveEnrollment({
  farmerId,
  encryptedTemplate,
  modelVersion,
  qualityScore = null,
  allowOverwrite = false,
}) {
  const now = new Date().toISOString();
  const existing = await getEnrollmentByFarmerId(farmerId);

  if (existing && !allowOverwrite) {
    const err = new Error('Face enrollment already exists for this farmer account.');
    err.statusCode = 409;
    err.code = 'FACE_ALREADY_ENROLLED';
    throw err;
  }

  if (canUseSupabaseForUser(farmerId)) {
    const sbRow = await trySupabase(async () => {
      const { data, error } = await supabase
        .from('face_enrollments')
        .upsert(
          {
            farmer_id: farmerId,
            encrypted_template: encryptedTemplate,
            model_version: modelVersion,
            enrollment_status: 'active',
            quality_score: qualityScore,
            updated_at: now,
          },
          { onConflict: 'farmer_id' }
        )
        .select()
        .single();
      if (error) throw error;
      return data;
    });

    if (sbRow) {
      await trySupabase(async () => {
        await supabase
          .from('profiles')
          .update({ face_enrolled: true, updated_at: now })
          .eq('id', farmerId);
      });
    }

    if (sbRow) return sbRow;
  }

  ensureStoreArrays();
  if (existing) {
    existing.encrypted_template = encryptedTemplate;
    existing.model_version = modelVersion;
    existing.enrollment_status = 'active';
    existing.quality_score = qualityScore;
    existing.updated_at = now;
    marketplaceStore.persist();
    return existing;
  }

  const record = {
    id: crypto.randomUUID(),
    farmer_id: farmerId,
    encrypted_template: encryptedTemplate,
    model_version: modelVersion,
    enrollment_status: 'active',
    quality_score: qualityScore,
    created_at: now,
    updated_at: now,
  };
  marketplaceStore.data.face_enrollments.push(record);
  marketplaceStore.persist();
  return record;
}

export async function createChallenge({
  farmerId,
  challengeType,
  challengeNonce,
  expiresAt,
}) {
  const now = new Date().toISOString();

  if (canUseSupabaseForUser(farmerId)) {
    const sbRow = await trySupabase(async () => {
      const { data, error } = await supabase
        .from('face_verification_sessions')
        .insert({
          farmer_id: farmerId,
          challenge_type: challengeType,
          challenge_nonce: challengeNonce,
          challenge_status: 'pending',
          expires_at: expiresAt,
          created_at: now,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    });
    if (sbRow) return sbRow;
  }

  ensureStoreArrays();
  const row = {
    id: crypto.randomUUID(),
    farmer_id: farmerId,
    challenge_type: challengeType,
    challenge_nonce: challengeNonce,
    challenge_status: 'pending',
    expires_at: expiresAt,
    consumed_at: null,
    created_at: now,
  };
  marketplaceStore.data.face_verification_sessions.push(row);
  marketplaceStore.persist();
  return row;
}

export async function getChallengeById(challengeId, farmerId) {
  if (!challengeId) return null;

  if (canUseSupabaseForUser(farmerId)) {
    const sbRow = await trySupabase(async () => {
      const { data, error } = await supabase
        .from('face_verification_sessions')
        .select('*')
        .eq('id', challengeId)
        .maybeSingle();
      if (error) throw error;
      return data || null;
    });
    if (sbRow !== null) return sbRow;
  }

  ensureStoreArrays();
  return (
    marketplaceStore.data.face_verification_sessions.find(
      (s) => s.id === challengeId
    ) || null
  );
}

export async function markChallengeStatus(challengeId, farmerId, status) {
  const now = new Date().toISOString();
  const consumedAt = status === 'consumed' || status === 'verified' ? now : null;

  if (canUseSupabaseForUser(farmerId)) {
    await trySupabase(async () => {
      await supabase
        .from('face_verification_sessions')
        .update({
          challenge_status: status,
          consumed_at: consumedAt,
        })
        .eq('id', challengeId);
    });
  }

  ensureStoreArrays();
  const row = marketplaceStore.data.face_verification_sessions.find(
    (s) => s.id === challengeId
  );
  if (row) {
    row.challenge_status = status;
    if (consumedAt) row.consumed_at = consumedAt;
    marketplaceStore.persist();
  }
}

export function isTokenJtiConsumed(jti) {
  ensureStoreArrays();
  const now = Date.now();
  // Prune expired JTIs
  marketplaceStore.data.consumed_face_token_jtis =
    marketplaceStore.data.consumed_face_token_jtis.filter(
      (entry) => entry.expMs > now
    );
  return marketplaceStore.data.consumed_face_token_jtis.some(
    (entry) => entry.jti === jti
  );
}

export function markTokenJtiConsumed(jti, expiresAtIso) {
  ensureStoreArrays();
  const expMs = new Date(expiresAtIso).getTime() || Date.now() + 120_000;
  marketplaceStore.data.consumed_face_token_jtis.push({ jti, expMs });
  marketplaceStore.persist();
}

export async function logAuditEvent({
  farmerId = null,
  eventType,
  result,
  metadata = {},
}) {
  const now = new Date().toISOString();
  // Never store biometric arrays in metadata
  const safeMetadata = { ...metadata };
  delete safeMetadata.descriptor;
  delete safeMetadata.encryptedTemplate;
  delete safeMetadata.image;

  if (farmerId && canUseSupabaseForUser(farmerId)) {
    await trySupabase(async () => {
      await supabase.from('face_auth_audit_logs').insert({
        farmer_id: farmerId,
        event_type: eventType,
        result,
        metadata: safeMetadata,
        created_at: now,
      });
    });
  }

  ensureStoreArrays();
  marketplaceStore.data.face_auth_audit_logs.push({
    id: crypto.randomUUID(),
    farmer_id: farmerId,
    event_type: eventType,
    result,
    metadata: safeMetadata,
    created_at: now,
  });
  if (marketplaceStore.data.face_auth_audit_logs.length > 500) {
    marketplaceStore.data.face_auth_audit_logs =
      marketplaceStore.data.face_auth_audit_logs.slice(-500);
  }
  marketplaceStore.persist();
}

export async function markProfileCompletedAndEnrolled(farmerId, { fullName }, accessToken = null) {
  const now = new Date().toISOString();
  const user = marketplaceStore.findUserById(farmerId);
  if (user) {
    if (fullName && fullName.trim().length >= 2) {
      user.full_name = fullName.trim();
    }
    user.profile_completed = true;
    user.face_enrolled = true;
    user.onboarding_completed = true;
    // Promote default unset/buyer role to farmer upon farmer onboarding
    if (!user.role || user.role === 'buyer') {
      user.role = 'farmer';
    }
    user.updated_at = now;
    marketplaceStore.persist();
  }

  const dbClient = UUID_REGEX.test(String(farmerId || ''))
    ? getSupabaseClientForRequest(accessToken)
    : null;
  if (dbClient) {
    await trySupabase(async () => {
      const basePatch = {
        full_name: user?.full_name || fullName?.trim(),
        role: user?.role || 'farmer',
        profile_completed: true,
        face_enrolled: true,
        updated_at: now,
      };
      const { error } = await dbClient
        .from('profiles')
        .update({
          ...basePatch,
          onboarding_completed: true,
        })
        .eq('id', farmerId);
      if (error && (error.code === '42703' || error.code === 'PGRST204')) {
        const { error: retryErr } = await dbClient
          .from('profiles')
          .update(basePatch)
          .eq('id', farmerId);
        if (retryErr) throw retryErr;
        return;
      }
      if (error) throw error;
    });
  }

  return user;
}
