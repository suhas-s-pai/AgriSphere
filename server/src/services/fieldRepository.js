import crypto from 'crypto';
import { supabase, isConfigured, hasServiceRoleKey } from '../config/supabase.js';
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

function ensureStoreFields() {
  if (!Array.isArray(marketplaceStore.data.farmer_fields)) {
    marketplaceStore.data.farmer_fields = [];
  }
}

async function trySupabase(fn) {
  try {
    return await fn();
  } catch (err) {
    console.warn('[FIELD SUPABASE FALLBACK]', err?.message || err);
    return null;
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

export async function listFieldsForFarmer(farmerId) {
  if (canUseSupabaseForUser(farmerId)) {
    const sbRows = await trySupabase(async () => {
      const { data, error } = await supabase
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

export async function getFieldByIdForFarmer(fieldId, farmerId) {
  if (canUseSupabaseForUser(farmerId)) {
    const sbRow = await trySupabase(async () => {
      const { data, error } = await supabase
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

export async function createFieldForFarmer(farmerId, payload) {
  const now = new Date().toISOString();
  const existingFields = await listFieldsForFarmer(farmerId);
  const shouldBeActive = existingFields.length === 0 || Boolean(payload.isActive);

  if (canUseSupabaseForUser(farmerId)) {
    const sbCreated = await trySupabase(async () => {
      if (shouldBeActive && existingFields.length > 0) {
        await supabase
          .from('farmer_fields')
          .update({ is_active: false, updated_at: now })
          .eq('farmer_id', farmerId);
      }

      const { data, error } = await supabase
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

export async function updateFieldForFarmer(fieldId, farmerId, payload) {
  const existing = await getFieldByIdForFarmer(fieldId, farmerId);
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

  if (canUseSupabaseForUser(farmerId)) {
    const sbUpdated = await trySupabase(async () => {
      const { data, error } = await supabase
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

export async function activateFieldForFarmer(fieldId, farmerId) {
  const existing = await getFieldByIdForFarmer(fieldId, farmerId);
  if (!existing) {
    const err = new Error('Agricultural field not found.');
    err.statusCode = 404;
    throw err;
  }

  const now = new Date().toISOString();

  if (canUseSupabaseForUser(farmerId)) {
    const sbActivated = await trySupabase(async () => {
      await supabase
        .from('farmer_fields')
        .update({ is_active: false, updated_at: now })
        .eq('farmer_id', farmerId);

      const { data, error } = await supabase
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

export async function deleteFieldForFarmer(fieldId, farmerId) {
  const existing = await getFieldByIdForFarmer(fieldId, farmerId);
  if (!existing) {
    const err = new Error('Agricultural field not found.');
    err.statusCode = 404;
    throw err;
  }

  const now = new Date().toISOString();

  if (canUseSupabaseForUser(farmerId)) {
    const sbDeleted = await trySupabase(async () => {
      const { error } = await supabase
        .from('farmer_fields')
        .delete()
        .eq('id', fieldId)
        .eq('farmer_id', farmerId);
      if (error) throw error;

      const remaining = await listFieldsForFarmer(farmerId);
      if (existing.is_active && remaining.length > 0) {
        await activateFieldForFarmer(remaining[0].id, farmerId);
      }
      return true;
    });
    if (sbDeleted) return { deletedId: fieldId };
  }

  ensureStoreFields();
  marketplaceStore.data.farmer_fields = marketplaceStore.data.farmer_fields.filter(
    (f) => !(f.id === fieldId && f.farmer_id === farmerId)
  );

  if (existing.is_active) {
    const nextField = marketplaceStore.data.farmer_fields.find(
      (f) => f.farmer_id === farmerId
    );
    if (nextField) {
      nextField.is_active = true;
      nextField.updated_at = now;
    }
  }
  marketplaceStore.persist();
  return { deletedId: fieldId };
}
