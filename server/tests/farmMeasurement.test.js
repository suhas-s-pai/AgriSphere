import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import app from '../src/app.js';
import marketplaceStore from '../src/db/marketplaceStore.js';
import { setSupabaseAuthVerifierForTesting } from '../src/middleware/auth.js';
import {
  SQM_PER_ACRE,
  SQM_PER_HECTARE,
  measurePolygon as serverMeasurePolygon,
} from '../src/utils/geodesicArea.js';
import { measurePolygon as clientMeasurePolygon } from '../../client/src/utils/geodesicArea.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STORE_PATH = path.resolve(__dirname, '../data/marketplace_store.json');

/**
 * Helper to construct a geodesic-accurate rectangle (widthMeters x heightMeters)
 * centered at (centerLat, centerLng) for sample polygon verification.
 */
function buildSampleRectangle(centerLat, centerLng, widthMeters, heightMeters) {
  const earthRadius = 6378137;
  const latRad = (centerLat * Math.PI) / 180;
  const dLat = ((heightMeters / 2) / earthRadius) * (180 / Math.PI);
  const dLng = ((widthMeters / 2) / (earthRadius * Math.cos(latRad))) * (180 / Math.PI);

  return [
    [Number((centerLat - dLat).toFixed(7)), Number((centerLng - dLng).toFixed(7))],
    [Number((centerLat - dLat).toFixed(7)), Number((centerLng + dLng).toFixed(7))],
    [Number((centerLat + dLat).toFixed(7)), Number((centerLng + dLng).toFixed(7))],
    [Number((centerLat + dLat).toFixed(7)), Number((centerLng - dLng).toFixed(7))],
  ];
}

describe('AgriSphere Geodesic Farm Area & Plot Persistence Tests', () => {
  let httpServer;
  let baseUrl;
  let storeBackupRaw = null;
  let storeExisted = false;

  before(async () => {
    storeExisted = fs.existsSync(STORE_PATH);
    if (storeExisted) {
      storeBackupRaw = fs.readFileSync(STORE_PATH, 'utf8');
    }

    await new Promise((resolve) => {
      httpServer = app.listen(0, '127.0.0.1', () => {
        const { port } = httpServer.address();
        baseUrl = `http://127.0.0.1:${port}/api/v1`;
        resolve();
      });
    });
  });

  after(async () => {
    setSupabaseAuthVerifierForTesting(null);
    if (storeExisted && storeBackupRaw !== null) {
      fs.writeFileSync(STORE_PATH, storeBackupRaw, 'utf8');
      marketplaceStore.data = JSON.parse(storeBackupRaw);
    }

    if (httpServer) {
      await new Promise((resolve) => httpServer.close(resolve));
    }
  });

  it('calculates accurate geodesic area for a 1-hectare (100m x 100m) sample polygon near Belagavi', () => {
    const oneHectareSquare = buildSampleRectangle(15.8497, 74.4977, 100, 100);

    const serverResult = serverMeasurePolygon(oneHectareSquare);
    const clientResult = clientMeasurePolygon(oneHectareSquare);

    assert.equal(serverResult.isValid, true);
    assert.deepEqual(serverResult, clientResult);

    // Expect ~10,000 m² within 0.5% tolerance (accounting for 7-decimal rounding and spherical/ellipsoidal difference)
    assert.ok(Math.abs(serverResult.areaSqM - 10000) < 50, `Expected ~10000 m², got ${serverResult.areaSqM}`);
    assert.ok(Math.abs(serverResult.areaHectares - 1.0) < 0.005);
    assert.ok(Math.abs(serverResult.areaAcres - 10000 / SQM_PER_ACRE) < 0.02);
    assert.ok(Math.abs(serverResult.perimeterM - 400) < 2);
  });

  it('calculates accurate geodesic area for a 1-acre sample polygon and a 100-hectare (1km x 1km) polygon', () => {
    const side1Acre = Math.sqrt(SQM_PER_ACRE); // ~63.6149 m
    const oneAcreSquare = buildSampleRectangle(15.8642, 74.5218, side1Acre, side1Acre);
    const oneAcreResult = serverMeasurePolygon(oneAcreSquare);

    assert.equal(oneAcreResult.isValid, true);
    assert.ok(Math.abs(oneAcreResult.areaAcres - 1.0) < 0.005);
    assert.ok(Math.abs(oneAcreResult.areaSqM - SQM_PER_ACRE) < 20);
    assert.ok(Math.abs(oneAcreResult.areaHectares - SQM_PER_ACRE / SQM_PER_HECTARE) < 0.002);

    const oneKmSquare = buildSampleRectangle(15.85, 74.5, 1000, 1000);
    const oneKmResult = serverMeasurePolygon(oneKmSquare);
    assert.equal(oneKmResult.isValid, true);
    assert.ok(Math.abs(oneKmResult.areaSqM - 1_000_000) < 1000);
    assert.ok(Math.abs(oneKmResult.areaHectares - 100) < 0.1);
    assert.ok(Math.abs(oneKmResult.areaAcres - 247.105) < 0.3);
  });

  it('rejects single-point, 2-point, zero-area collinear, and self-intersecting polygons', () => {
    assert.equal(serverMeasurePolygon([[15.85, 74.5]]).isValid, false);
    assert.equal(serverMeasurePolygon([[15.85, 74.5], [15.851, 74.501]]).isValid, false);

    // Collinear points
    assert.equal(
      serverMeasurePolygon([
        [15.85, 74.5],
        [15.851, 74.5],
        [15.852, 74.5],
      ]).isValid,
      false
    );

    // Self-intersecting bowtie polygon
    const bowtie = [
      [15.85, 74.5],
      [15.851, 74.501],
      [15.851, 74.5],
      [15.85, 74.501],
    ];
    const bowtieResult = serverMeasurePolygon(bowtie);
    assert.equal(bowtieResult.isValid, false);
    assert.match(bowtieResult.error, /cross each other/i);
  });

  it('enforces authentication, persistent CRUD, total area recalculation, and user isolation on farm APIs', async () => {
    // 1. Unauthenticated requests must be rejected
    const unauthRes = await fetch(`${baseUrl}/farms/me`);
    assert.equal(unauthRes.status, 401);

    // 2. Authenticate Farmer A and Farmer B via Google OAuth
    const idA = '11111111-1111-4111-8111-111111111111';
    const idB = '22222222-2222-4222-8222-222222222222';
    const emailA = `farmera_${Date.now()}@gmail.com`;
    const emailB = `farmerb_${Date.now()}@gmail.com`;
    const tokenA = 'google-farm-token-a';
    const tokenB = 'google-farm-token-b';

    setSupabaseAuthVerifierForTesting(async (tok) => {
      if (tok === tokenA) {
        return {
          id: idA,
          email: emailA,
          email_confirmed_at: '2026-11-26T00:00:00.000Z',
          app_metadata: { provider: 'google', providers: ['google'] },
          user_metadata: { full_name: 'Farmer Test A', email_verified: true },
        };
      }
      if (tok === tokenB) {
        return {
          id: idB,
          email: emailB,
          email_confirmed_at: '2026-11-26T00:00:00.000Z',
          app_metadata: { provider: 'google', providers: ['google'] },
          user_metadata: { full_name: 'Farmer Test B', email_verified: true },
        };
      }
      return null;
    });

    const syncARes = await fetch(`${baseUrl}/auth/google/session`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.equal(syncARes.status, 200);
    await fetch(`${baseUrl}/auth/onboarding`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
      body: JSON.stringify({ accountType: 'farmer', district: 'Belagavi' }),
    });

    const syncBRes = await fetch(`${baseUrl}/auth/google/session`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    assert.equal(syncBRes.status, 200);
    await fetch(`${baseUrl}/auth/onboarding`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenB}` },
      body: JSON.stringify({ accountType: 'farmer', district: 'Dharwad' }),
    });

    // 3. New farmer starts with 0 plots and 0 measured area (no fake 5.5 acres)
    const emptyFarmRes = await fetch(`${baseUrl}/farms/me`, {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.equal(emptyFarmRes.status, 200);
    const emptyData = (await emptyFarmRes.json()).data;
    assert.equal(emptyData.plots.length, 0);
    assert.equal(emptyData.summary.totalAreaSqM, 0);
    assert.equal(emptyData.summary.totalAreaAcres, 0);

    // 4. Create Plot 1 (~1 hectare)
    const poly1 = buildSampleRectangle(15.85, 74.5, 100, 100);
    const create1Res = await fetch(`${baseUrl}/farms/plots`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({
        plotName: 'North Maize Field',
        cropName: 'Maize',
        soilType: 'Medium Black Soil',
        irrigationMethod: 'Drip System',
        boundaryCoordinates: poly1,
      }),
    });
    assert.equal(create1Res.status, 201);
    const create1Data = (await create1Res.json()).data;
    const plot1 = create1Data.plot;
    assert.ok(plot1.id);
    assert.ok(plot1.created_at);
    assert.ok(plot1.updated_at);
    assert.equal(plot1.is_approximate_measurement, true);
    assert.ok(Math.abs(plot1.area_hectares - 1.0) < 0.01);
    assert.equal(create1Data.summary.plotCount, 1);

    // 5. Create Plot 2 (~2 hectares: 200m x 100m) and verify automatic total area update
    const poly2 = buildSampleRectangle(15.855, 74.505, 200, 100);
    const create2Res = await fetch(`${baseUrl}/farms/plots`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({
        plotName: 'South Groundnut Field',
        cropName: 'Groundnut',
        soilType: 'Red Loamy Soil',
        irrigationMethod: 'Sprinkler System',
        boundaryCoordinates: poly2,
      }),
    });
    assert.equal(create2Res.status, 201);
    const create2Data = (await create2Res.json()).data;
    assert.equal(create2Data.summary.plotCount, 2);
    assert.ok(Math.abs(create2Data.summary.totalAreaHectares - 3.0) < 0.02);

    // 6. Edit Plot 1 boundary to 50m x 50m (~0.25 ha) and verify total recalculates to ~2.25 ha
    const poly1Smaller = buildSampleRectangle(15.85, 74.5, 50, 50);
    const update1Res = await fetch(`${baseUrl}/farms/plots/${plot1.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({
        plotName: 'North Maize Field (Updated)',
        boundaryCoordinates: poly1Smaller,
      }),
    });
    assert.equal(update1Res.status, 200);
    const update1Data = (await update1Res.json()).data;
    assert.ok(Math.abs(update1Data.plot.area_hectares - 0.25) < 0.005);
    assert.ok(Math.abs(update1Data.summary.totalAreaHectares - 2.25) < 0.02);

    // 7. User B cannot view, update, or delete User A's plot
    const farmBRes = await fetch(`${baseUrl}/farms/me`, {
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    assert.equal((await farmBRes.json()).data.plots.length, 0);

    const hijackUpdate = await fetch(`${baseUrl}/farms/plots/${plot1.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenB}`,
      },
      body: JSON.stringify({ plotName: 'Hijacked' }),
    });
    assert.equal(hijackUpdate.status, 404);

    const hijackDelete = await fetch(`${baseUrl}/farms/plots/${plot1.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    assert.equal(hijackDelete.status, 404);

    // 8. User A deletes Plot 1 and total updates back to ~2.0 ha
    const delete1Res = await fetch(`${baseUrl}/farms/plots/${plot1.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.equal(delete1Res.status, 200);
    const delete1Data = (await delete1Res.json()).data;
    assert.equal(delete1Data.summary.plotCount, 1);
    assert.ok(Math.abs(delete1Data.summary.totalAreaHectares - 2.0) < 0.02);
  });
});
