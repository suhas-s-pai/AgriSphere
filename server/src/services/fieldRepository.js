import crypto from 'crypto';
import { getSupabaseClientForRequest } from '../config/supabase.js';
import { ensureSupabaseProfileExists } from '../middleware/auth.js';
import marketplaceStore from '../db/marketplaceStore.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function getDbClient(userId, accessToken = null) {
  if (!UUID_REGEX.test(String(userId || ''))) return null;
  return getSupabaseClientForRequest(accessToken);
}

function ensureStoreFields() {
  if (!Array.isArray(marketplaceStore.data.farmer_fields)) {
    marketplaceStore.data.farmer_fields = [];
  }
}

function isNetworkConnectivityError(err) {
  const msg = String(err?.message || err || '').toLowerCase();
  return (
    msg.includes('fetch failed') ||
    msg.includes('econnrefused') ||
    msg.includes('enotfound') ||
    msg.includes('etimedout') ||
    msg.includes('network')
  );
}

async function trySupabase(fn) {
  try {
    return await fn();
  } catch (err) {
    if (isNetworkConnectivityError(err)) {
      console.warn('[FIELD SUPABASE FALLBACK]', err?.message || err);
      return null;
    }
    // Surface real PostgreSQL / RLS / schema errors instead of pretending fields = []
    console.error('[FIELD SUPABASE ERROR]', err?.code || '', err?.message || err);
    const dbErr = new Error(err?.message || 'Database error while accessing agricultural fields.');
    dbErr.statusCode = err?.code === '42501' ? 403 : 500;
    dbErr.code = err?.code || 'SUPABASE_FIELD_ERROR';
    throw dbErr;
  }
}

function normalizeFieldRow(row) {
  if (!row) return null;
  return {
    ...row,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    area_acres: row.area_acres != null ? Number(row.area_acres) : null,
    is_active: Boolean(row.is_active),
  };
}

export async function listFieldsForFarmer(farmerId, accessToken = null) {
  const dbClient = getDbClient(farmerId, accessToken);
  if (dbClient) {
    const sbRows = await trySupabase(async () => {
      const { data, error } = await dbClient
        .from('farmer_fields')
        .select('*')
        .eq('farmer_id', farmerId)
        .order('is_active', { ascending: false })
        .order('created_at', { ascending: true });
      if (error) throw error;
      return (data || []).map(normalizeFieldRow);
    });
    if (sbRows !== null) return sbRows;
  }

  ensureStoreFields();
  return marketplaceStore.data.farmer_fields
    .filter((f) => f.farmer_id === farmerId)
    .sort((a, b) => Number(b.is_active) - Number(a.is_active) || new Date(a.created_at) - new Date(b.created_at))
    .map(normalizeFieldRow);
}

export async function getFieldByIdForFarmer(fieldId, farmerId, accessToken = null) {
  const dbClient = getDbClient(farmerId, accessToken);
  if (dbClient) {
    const sbRow = await trySupabase(async () => {
      const { data, error } = await dbClient
        .from('farmer_fields')
        .select('*')
        .eq('id', fieldId)
        .maybeSingle();
      if (error) throw error;
      return data || null;
    });
    if (sbRow !== null) {
      if (sbRow.farmer_id !== farmerId) {
        const err = new Error('You do not have permission to access this field.');
        err.statusCode = 403;
        throw err;
      }
      return normalizeFieldRow(sbRow);
    }
  }

  ensureStoreFields();
  const field = marketplaceStore.data.farmer_fields.find((f) => f.id === fieldId);
  if (!field) return null;
  if (field.farmer_id !== farmerId) {
    const err = new Error('You do not have permission to access this field.');
    err.statusCode = 403;
    throw err;
  }
  return normalizeFieldRow(field);
}

export async function createFieldForFarmer(farmerId, payload, accessToken = null, userContext = null) {
  const now = new Date().toISOString();
  const shouldBeActive = Boolean(payload.isActive);

  if (userContext?.supabaseAuthUid && String(farmerId) !== String(userContext.supabaseAuthUid)) {
    const err = new Error('Authenticated farmer profile UUID does not match Supabase Auth user ID.');
    err.statusCode = 403;
    err.code = 'FARMER_ID_MISMATCH';
    throw err;
  }

  const dbClient = getDbClient(farmerId, accessToken);
  if (dbClient) {
    const sbCreated = await trySupabase(async () => {
      // Guarantee public.profiles row exists for farmerId before inserting into farmer_fields
      await ensureSupabaseProfileExists(
        {
          id: farmerId,
          full_name: userContext?.full_name || null,
          email: userContext?.email || null,
          avatar_url: userContext?.avatar_url || null,
          role: userContext?.role || 'farmer',
          profile_completed: Boolean(userContext?.profile_completed),
          face_enrolled: Boolean(userContext?.face_enrolled),
          onboarding_completed: Boolean(userContext?.onboarding_completed),
          district: userContext?.district || null,
          state: userContext?.state || null,
          pincode: userContext?.pincode || null,
        },
        accessToken
      );

      if (shouldBeActive) {
        await dbClient
          .from('farmer_fields')
          .update({ is_active: false, updated_at: now })
          .eq('farmer_id', farmerId);
      }

      const { data, error } = await dbClient
        .from('farmer_fields')
        .insert({
          farmer_id: farmerId,
          field_name: payload.fieldName.trim(),
          address: payload.address.trim(),
          latitude: Number(payload.latitude),
          longitude: Number(payload.longitude),
          city: payload.city?.trim() || null,
          district: payload.district?.trim() || null,
          state: payload.state?.trim() || null,
          pincode: payload.pincode?.trim() || null,
          crop_name: payload.cropName?.trim() || null,
          area_acres: payload.areaAcres != null ? Number(payload.areaAcres) : null,
          is_active: shouldBeActive,
          created_at: now,
          updated_at: now,
        })
        .select()
        .single();
      if (error) throw error;
      return normalizeFieldRow(data);
    });
    if (sbCreated) return sbCreated;
  }

  ensureStoreFields();
  if (shouldBeActive) {
    marketplaceStore.data.farmer_fields.forEach((f) => {
      if (f.farmer_id === farmerId) {
        f.is_active = false;
        f.updated_at = now;
      }
    });
  }

  const record = {
    id: crypto.randomUUID(),
    farmer_id: farmerId,
    field_name: payload.fieldName.trim(),
    address: payload.address.trim(),
    latitude: Number(payload.latitude),
    longitude: Number(payload.longitude),
    city: payload.city?.trim() || null,
    district: payload.district?.trim() || null,
    state: payload.state?.trim() || null,
    pincode: payload.pincode?.trim() || null,
    crop_name: payload.cropName?.trim() || null,
    area_acres: payload.areaAcres != null ? Number(payload.areaAcres) : null,
    is_active: shouldBeActive,
    created_at: now,
    updated_at: now,
  };

  marketplaceStore.data.farmer_fields.push(record);
  marketplaceStore.persist();
  return normalizeFieldRow(record);
}

export async function updateFieldForFarmer(fieldId, farmerId, payload, accessToken = null) {
  const existing = await getFieldByIdForFarmer(fieldId, farmerId, accessToken);
  if (!existing) {
    const err = new Error('Agricultural field not found.');
    err.statusCode = 404;
    throw err;
  }

  const now = new Date().toISOString();
  const updates = {
    field_name: payload.fieldName !== undefined ? payload.fieldName.trim() : existing.field_name,
    address: payload.address !== undefined ? payload.address.trim() : existing.address,
    latitude: payload.latitude !== undefined ? Number(payload.latitude) : existing.latitude,
    longitude: payload.longitude !== undefined ? Number(payload.longitude) : existing.longitude,
    city: payload.city !== undefined ? (payload.city?.trim() || null) : existing.city,
    district: payload.district !== undefined ? (payload.district?.trim() || null) : existing.district,
    state: payload.state !== undefined ? (payload.state?.trim() || null) : existing.state,
    pincode: payload.pincode !== undefined ? (payload.pincode?.trim() || null) : existing.pincode,
    crop_name: payload.cropName !== undefined ? (payload.cropName?.trim() || null) : existing.crop_name,
    area_acres: payload.areaAcres !== undefined ? (payload.areaAcres != null ? Number(payload.areaAcres) : null) : existing.area_acres,
    updated_at: now,
  };

  const dbClient = getDbClient(farmerId, accessToken);
  if (dbClient) {
    const sbUpdated = await trySupabase(async () => {
      const { data, error } = await dbClient
        .from('farmer_fields')
        .update(updates)
        .eq('id', fieldId)
        .eq('farmer_id', farmerId)
        .select()
        .single();
      if (error) throw error;
      return normalizeFieldRow(data);
    });
    if (sbUpdated) return sbUpdated;
  }

  ensureStoreFields();
  const idx = marketplaceStore.data.farmer_fields.findIndex(
    (f) => f.id === fieldId && f.farmer_id === farmerId
  );
  if (idx === -1) {
    const err = new Error('Agricultural field not found.');
    err.statusCode = 404;
    throw err;
  }

  marketplaceStore.data.farmer_fields[idx] = {
    ...marketplaceStore.data.farmer_fields[idx],
    ...updates,
  };
  marketplaceStore.persist();
  return normalizeFieldRow(marketplaceStore.data.farmer_fields[idx]);
}

export async function activateFieldForFarmer(fieldId, farmerId, accessToken = null) {
  const existing = await getFieldByIdForFarmer(fieldId, farmerId, accessToken);
  if (!existing) {
    const err = new Error('Agricultural field not found.');
    err.statusCode = 404;
    throw err;
  }

  const now = new Date().toISOString();

  const dbClient = getDbClient(farmerId, accessToken);
  if (dbClient) {
    const sbActivated = await trySupabase(async () => {
      await dbClient
        .from('farmer_fields')
        .update({ is_active: false, updated_at: now })
        .eq('farmer_id', farmerId);

      const { data, error } = await dbClient
        .from('farmer_fields')
        .update({ is_active: true, updated_at: now })
        .eq('id', fieldId)
        .eq('farmer_id', farmerId)
        .select()
        .single();
      if (error) throw error;
      return normalizeFieldRow(data);
    });
    if (sbActivated) return sbActivated;
  }

  ensureStoreFields();
  let activated = null;
  marketplaceStore.data.farmer_fields.forEach((f) => {
    if (f.farmer_id === farmerId) {
      f.is_active = f.id === fieldId;
      f.updated_at = now;
      if (f.is_active) activated = f;
    }
  });
  marketplaceStore.persist();
  return normalizeFieldRow(activated);
}

export async function deleteFieldForFarmer(fieldId, farmerId, accessToken = null) {
  const existing = await getFieldByIdForFarmer(fieldId, farmerId, accessToken);
  if (!existing) {
    const err = new Error('Agricultural field not found.');
    err.statusCode = 404;
    throw err;
  }

  const dbClient = getDbClient(farmerId, accessToken);
  if (dbClient) {
    const sbDeleted = await trySupabase(async () => {
      const { error } = await dbClient
        .from('farmer_fields')
        .delete()
        .eq('id', fieldId)
        .eq('farmer_id', farmerId);
      if (error) throw error;
      return true;
    });
    if (sbDeleted) return { deletedId: fieldId, wasActive: existing.is_active };
  }

  ensureStoreFields();
  marketplaceStore.data.farmer_fields = marketplaceStore.data.farmer_fields.filter(
    (f) => !(f.id === fieldId && f.farmer_id === farmerId)
  );
  marketplaceStore.persist();
  return { deletedId: fieldId, wasActive: existing.is_active };
}
