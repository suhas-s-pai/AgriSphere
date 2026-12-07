import crypto from 'crypto';
import { getSupabaseClientForRequest } from '../config/supabase.js';
import marketplaceStore from '../db/marketplaceStore.js';
import { convertAreaFromSqM, measurePolygon } from '../utils/geodesicArea.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const FIELD_TAG_REGEX = /^\[field:([0-9a-f-]+)\]\s*/i;

function getDbClient(userId, accessToken = null) {
  if (!UUID_REGEX.test(String(userId || ''))) return null;
  return getSupabaseClientForRequest(accessToken);
}

function encodePlotNotes(notes, fieldId) {
  const clean = (notes || '').replace(FIELD_TAG_REGEX, '').trim();
  if (fieldId) {
    return clean ? `[field:${fieldId}] ${clean}` : `[field:${fieldId}]`;
  }
  return clean || null;
}

function normalizePlotRow(row) {
  if (!row) return null;
  const rawNotes = typeof row.notes === 'string' ? row.notes : '';
  const match = rawNotes.match(FIELD_TAG_REGEX);
  const extractedFieldId = row.field_id || (match ? match[1] : null);
  const cleanNotes = rawNotes.replace(FIELD_TAG_REGEX, '').trim() || null;
  return {
    ...row,
    field_id: extractedFieldId,
    notes: cleanNotes,
  };
}

function buildSummary(plots) {
  const totalAreaSqM = plots.reduce((sum, p) => sum + Number(p.area_sqm || 0), 0);
  const converted = convertAreaFromSqM(totalAreaSqM);
  return {
    plotCount: plots.length,
    totalAreaSqM: converted.areaSqM,
    totalAreaHectares: converted.areaHectares,
    totalAreaAcres: converted.areaAcres,
  };
}

function ensureStoreArrays() {
  if (!Array.isArray(marketplaceStore.data.farms)) {
    marketplaceStore.data.farms = [];
  }
  if (!Array.isArray(marketplaceStore.data.farm_plots)) {
    marketplaceStore.data.farm_plots = [];
  }
}

function syncStoreFarmTotal(farmId) {
  ensureStoreArrays();
  const farm = marketplaceStore.data.farms.find((f) => f.id === farmId);
  if (!farm) return null;
  const plots = marketplaceStore.data.farm_plots.filter((p) => p.farm_id === farmId);
  const totalAreaSqM = plots.reduce((sum, p) => sum + Number(p.area_sqm || 0), 0);
  farm.total_area_sqm = Number(totalAreaSqM.toFixed(2));
  farm.updated_at = new Date().toISOString();
  return farm;
}

async function trySupabase(fn) {
  try {
    return await fn();
  } catch (err) {
    console.warn('[FARM SUPABASE FALLBACK]', err?.message || err);
    return null;
  }
}

export async function getFarmAndPlotsForUser(userId, accessToken = null) {
  const dbClient = getDbClient(userId, accessToken);
  if (dbClient) {
    const sbResult = await trySupabase(async () => {
      const { data: farm, error: farmErr } = await dbClient
        .from('farms')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (farmErr) throw farmErr;
      if (!farm) {
        return { farm: null, plots: [], summary: buildSummary([]) };
      }

      const { data: plots, error: plotsErr } = await dbClient
        .from('farm_plots')
        .select('*')
        .eq('user_id', userId)
        .eq('farm_id', farm.id)
        .order('created_at', { ascending: false });

      if (plotsErr) throw plotsErr;
      const normalizedPlots = (plots || []).map(normalizePlotRow);
      return {
        farm,
        plots: normalizedPlots,
        summary: buildSummary(normalizedPlots),
      };
    });

    if (sbResult) return sbResult;
  }

  ensureStoreArrays();
  const farm = marketplaceStore.data.farms.find((f) => f.user_id === userId) || null;
  const plots = farm
    ? marketplaceStore.data.farm_plots
        .filter((p) => p.user_id === userId && p.farm_id === farm.id)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .map(normalizePlotRow)
    : [];

  return {
    farm,
    plots,
    summary: buildSummary(plots),
  };
}

export async function upsertFarmForUser(userId, user, payload, accessToken = null) {
  const now = new Date().toISOString();
  const cleanFields = {
    farm_name: payload.farmName?.trim() || `${user?.full_name || 'Farmer'}'s Farm Holding`,
    survey_number: payload.surveyNumber !== undefined ? (payload.surveyNumber?.trim() || null) : undefined,
    village: payload.village !== undefined ? (payload.village?.trim() || null) : undefined,
    district: payload.district !== undefined ? (payload.district?.trim() || null) : undefined,
    state: payload.state !== undefined ? (payload.state?.trim() || null) : undefined,
    pincode: payload.pincode !== undefined ? (payload.pincode?.trim() || null) : undefined,
    full_address: payload.fullAddress !== undefined ? (payload.fullAddress?.trim() || null) : undefined,
    center_latitude: payload.centerLatitude !== undefined ? payload.centerLatitude : undefined,
    center_longitude: payload.centerLongitude !== undefined ? payload.centerLongitude : undefined,
    water_source: payload.waterSource !== undefined ? (payload.waterSource?.trim() || null) : undefined,
    soil_type: payload.soilType !== undefined ? (payload.soilType?.trim() || null) : undefined,
  };

  const dbClient = getDbClient(userId, accessToken);
  if (dbClient) {
    const sbFarm = await trySupabase(async () => {
      const { data: existing } = await dbClient
        .from('farms')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      const upsertPayload = {
        user_id: userId,
        farm_name: cleanFields.farm_name,
        survey_number: cleanFields.survey_number !== undefined ? cleanFields.survey_number : existing?.survey_number ?? null,
        village: cleanFields.village !== undefined ? cleanFields.village : existing?.village ?? user?.district ?? null,
        district: cleanFields.district !== undefined ? cleanFields.district : existing?.district ?? user?.district ?? null,
        state: cleanFields.state !== undefined ? cleanFields.state : existing?.state ?? user?.state ?? null,
        pincode: cleanFields.pincode !== undefined ? cleanFields.pincode : existing?.pincode ?? user?.pincode ?? null,
        full_address: cleanFields.full_address !== undefined ? cleanFields.full_address : existing?.full_address ?? null,
        center_latitude: cleanFields.center_latitude !== undefined ? cleanFields.center_latitude : existing?.center_latitude ?? null,
        center_longitude: cleanFields.center_longitude !== undefined ? cleanFields.center_longitude : existing?.center_longitude ?? null,
        water_source: cleanFields.water_source !== undefined ? cleanFields.water_source : existing?.water_source ?? null,
        soil_type: cleanFields.soil_type !== undefined ? cleanFields.soil_type : existing?.soil_type ?? null,
        updated_at: now,
      };

      if (existing) {
        const { data, error } = await dbClient
          .from('farms')
          .update(upsertPayload)
          .eq('id', existing.id)
          .eq('user_id', userId)
          .select()
          .single();
        if (error) throw error;
        return data;
      }

      const { data, error } = await dbClient
        .from('farms')
        .insert({
          id: crypto.randomUUID(),
          ...upsertPayload,
          total_area_sqm: 0,
          created_at: now,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    });

    if (sbFarm) {
      return getFarmAndPlotsForUser(userId, accessToken);
    }
  }

  ensureStoreArrays();
  let farm = marketplaceStore.data.farms.find((f) => f.user_id === userId);
  if (farm) {
    Object.entries(cleanFields).forEach(([k, v]) => {
      if (v !== undefined) farm[k] = v;
    });
    farm.updated_at = now;
  } else {
    farm = {
      id: crypto.randomUUID(),
      user_id: userId,
      farm_name: cleanFields.farm_name,
      survey_number: cleanFields.survey_number ?? null,
      village: cleanFields.village ?? user?.district ?? null,
      district: cleanFields.district ?? user?.district ?? null,
      state: cleanFields.state ?? user?.state ?? null,
      pincode: cleanFields.pincode ?? user?.pincode ?? null,
      full_address: cleanFields.full_address ?? null,
      center_latitude: cleanFields.center_latitude ?? null,
      center_longitude: cleanFields.center_longitude ?? null,
      water_source: cleanFields.water_source ?? null,
      soil_type: cleanFields.soil_type ?? null,
      total_area_sqm: 0,
      created_at: now,
      updated_at: now,
    };
    marketplaceStore.data.farms.push(farm);
  }
  marketplaceStore.persist();
  return getFarmAndPlotsForUser(userId, accessToken);
}

export async function createPlotForUser(userId, user, plotInput, accessToken = null) {
  const measurement = measurePolygon(plotInput.boundaryCoordinates);
  if (!measurement.isValid) {
    const err = new Error(measurement.error);
    err.statusCode = 400;
    throw err;
  }

  let { farm, plots: existingPlots } = await getFarmAndPlotsForUser(userId, accessToken);
  if (plotInput.fieldId && Array.isArray(existingPlots)) {
    const existingForField = existingPlots.find((p) => p.field_id === plotInput.fieldId);
    if (existingForField) {
      return updatePlotForUser(userId, existingForField.id, plotInput, accessToken);
    }
  }

  if (!farm) {
    const ensured = await upsertFarmForUser(
      userId,
      user,
      {
        farmName: `${user?.full_name || 'Farmer'}'s Farm Holding`,
        village: plotInput.locationInfo?.city || plotInput.locationInfo?.village || user?.district || null,
        district: plotInput.locationInfo?.district || user?.district || null,
        state: plotInput.locationInfo?.state || user?.state || null,
        pincode: plotInput.locationInfo?.pincode || user?.pincode || null,
        fullAddress: plotInput.locationInfo?.fullAddress || null,
        centerLatitude: measurement.centroid[0],
        centerLongitude: measurement.centroid[1],
      },
      accessToken
    );
    farm = ensured.farm;
  } else if (
    farm.center_latitude == null &&
    farm.center_longitude == null &&
    measurement.centroid
  ) {
    await upsertFarmForUser(
      userId,
      user,
      {
        farmName: farm.farm_name,
        centerLatitude: measurement.centroid[0],
        centerLongitude: measurement.centroid[1],
        village: farm.village || plotInput.locationInfo?.city || null,
        district: farm.district || plotInput.locationInfo?.district || null,
        state: farm.state || plotInput.locationInfo?.state || null,
        fullAddress: farm.full_address || plotInput.locationInfo?.fullAddress || null,
      },
      accessToken
    );
  }

  const now = new Date().toISOString();
  const plotRecord = {
    id: crypto.randomUUID(),
    farm_id: farm.id,
    user_id: userId,
    plot_name: plotInput.plotName.trim(),
    boundary_geojson: measurement.geoJson,
    boundary_coordinates: measurement.coordinates,
    centroid_latitude: measurement.centroid[0],
    centroid_longitude: measurement.centroid[1],
    area_sqm: measurement.areaSqM,
    area_hectares: measurement.areaHectares,
    area_acres: measurement.areaAcres,
    perimeter_m: measurement.perimeterM,
    crop_name: plotInput.cropName.trim(),
    soil_type: plotInput.soilType.trim(),
    irrigation_method: plotInput.irrigationMethod.trim(),
    growth_stage: plotInput.growthStage?.trim() || null,
    notes: encodePlotNotes(plotInput.notes, plotInput.fieldId),
    is_approximate_measurement: true,
    created_at: now,
    updated_at: now,
  };

  const dbClient = getDbClient(userId, accessToken);
  if (dbClient) {
    const sbPlot = await trySupabase(async () => {
      const { data, error } = await dbClient
        .from('farm_plots')
        .insert(plotRecord)
        .select()
        .single();
      if (error) throw error;
      return normalizePlotRow(data);
    });

    if (sbPlot) {
      const state = await getFarmAndPlotsForUser(userId, accessToken);
      return { plot: sbPlot, ...state };
    }
  }

  ensureStoreArrays();
  marketplaceStore.data.farm_plots.push(plotRecord);
  syncStoreFarmTotal(farm.id);
  marketplaceStore.persist();

  const state = await getFarmAndPlotsForUser(userId, accessToken);
  return { plot: normalizePlotRow(plotRecord), ...state };
}

export async function updatePlotForUser(userId, plotId, plotInput, accessToken = null) {
  const dbClient = getDbClient(userId, accessToken);
  if (dbClient) {
    const sbResult = await trySupabase(async () => {
      const { data: existing, error: fetchErr } = await dbClient
        .from('farm_plots')
        .select('*')
        .eq('id', plotId)
        .eq('user_id', userId)
        .maybeSingle();

      if (fetchErr) throw fetchErr;
      if (!existing) return { notFound: true };

      let measurement = null;
      if (plotInput.boundaryCoordinates !== undefined) {
        measurement = measurePolygon(plotInput.boundaryCoordinates);
        if (!measurement.isValid) {
          const err = new Error(measurement.error);
          err.statusCode = 400;
          throw err;
        }
      }

      const updates = {
        plot_name: plotInput.plotName !== undefined ? plotInput.plotName.trim() : existing.plot_name,
        crop_name: plotInput.cropName !== undefined ? plotInput.cropName.trim() : existing.crop_name,
        soil_type: plotInput.soilType !== undefined ? plotInput.soilType.trim() : existing.soil_type,
        irrigation_method:
          plotInput.irrigationMethod !== undefined
            ? plotInput.irrigationMethod.trim()
            : existing.irrigation_method,
        growth_stage:
          plotInput.growthStage !== undefined
            ? plotInput.growthStage?.trim() || null
            : existing.growth_stage,
        notes:
          plotInput.notes !== undefined || plotInput.fieldId !== undefined
            ? encodePlotNotes(
                plotInput.notes !== undefined ? plotInput.notes : existing.notes,
                plotInput.fieldId !== undefined
                  ? plotInput.fieldId
                  : normalizePlotRow(existing)?.field_id
              )
            : existing.notes,
        updated_at: new Date().toISOString(),
      };

      if (measurement) {
        updates.boundary_geojson = measurement.geoJson;
        updates.boundary_coordinates = measurement.coordinates;
        updates.centroid_latitude = measurement.centroid[0];
        updates.centroid_longitude = measurement.centroid[1];
        updates.area_sqm = measurement.areaSqM;
        updates.area_hectares = measurement.areaHectares;
        updates.area_acres = measurement.areaAcres;
        updates.perimeter_m = measurement.perimeterM;
      }

      const { data: updated, error: updErr } = await dbClient
        .from('farm_plots')
        .update(updates)
        .eq('id', plotId)
        .eq('user_id', userId)
        .select()
        .single();
      if (updErr) throw updErr;
      return { updated: normalizePlotRow(updated) };
    });

    if (sbResult?.notFound) return null;
    if (sbResult?.updated) {
      const state = await getFarmAndPlotsForUser(userId, accessToken);
      return { plot: sbResult.updated, ...state };
    }
  }

  ensureStoreArrays();
  const existing = marketplaceStore.data.farm_plots.find(
    (p) => p.id === plotId && p.user_id === userId
  );
  if (!existing) return null;

  if (plotInput.boundaryCoordinates !== undefined) {
    const measurement = measurePolygon(plotInput.boundaryCoordinates);
    if (!measurement.isValid) {
      const err = new Error(measurement.error);
      err.statusCode = 400;
      throw err;
    }
    existing.boundary_geojson = measurement.geoJson;
    existing.boundary_coordinates = measurement.coordinates;
    existing.centroid_latitude = measurement.centroid[0];
    existing.centroid_longitude = measurement.centroid[1];
    existing.area_sqm = measurement.areaSqM;
    existing.area_hectares = measurement.areaHectares;
    existing.area_acres = measurement.areaAcres;
    existing.perimeter_m = measurement.perimeterM;
  }

  if (plotInput.plotName !== undefined) existing.plot_name = plotInput.plotName.trim();
  if (plotInput.cropName !== undefined) existing.crop_name = plotInput.cropName.trim();
  if (plotInput.soilType !== undefined) existing.soil_type = plotInput.soilType.trim();
  if (plotInput.irrigationMethod !== undefined) {
    existing.irrigation_method = plotInput.irrigationMethod.trim();
  }
  if (plotInput.growthStage !== undefined) existing.growth_stage = plotInput.growthStage?.trim() || null;
  if (plotInput.notes !== undefined || plotInput.fieldId !== undefined) {
    existing.notes = encodePlotNotes(
      plotInput.notes !== undefined ? plotInput.notes : existing.notes,
      plotInput.fieldId !== undefined ? plotInput.fieldId : normalizePlotRow(existing)?.field_id
    );
  }
  existing.updated_at = new Date().toISOString();

  syncStoreFarmTotal(existing.farm_id);
  marketplaceStore.persist();

  const state = await getFarmAndPlotsForUser(userId, accessToken);
  return { plot: normalizePlotRow(existing), ...state };
}

export async function deletePlotForUser(userId, plotId, accessToken = null) {
  const dbClient = getDbClient(userId, accessToken);
  if (dbClient) {
    const sbResult = await trySupabase(async () => {
      const { data: existing, error: fetchErr } = await dbClient
        .from('farm_plots')
        .select('id, farm_id')
        .eq('id', plotId)
        .eq('user_id', userId)
        .maybeSingle();

      if (fetchErr) throw fetchErr;
      if (!existing) return { notFound: true };

      const { error: delErr } = await dbClient
        .from('farm_plots')
        .delete()
        .eq('id', plotId)
        .eq('user_id', userId);
      if (delErr) throw delErr;

      return { deleted: true };
    });

    if (sbResult?.notFound) return null;
    if (sbResult?.deleted) {
      return getFarmAndPlotsForUser(userId, accessToken);
    }
  }

  ensureStoreArrays();
  const idx = marketplaceStore.data.farm_plots.findIndex(
    (p) => p.id === plotId && p.user_id === userId
  );
  if (idx === -1) return null;

  const [removed] = marketplaceStore.data.farm_plots.splice(idx, 1);
  syncStoreFarmTotal(removed.farm_id);
  marketplaceStore.persist();

  return getFarmAndPlotsForUser(userId, accessToken);
}
