import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import app from '../src/app.js';
import marketplaceStore from '../src/db/marketplaceStore.js';
import { setSupabaseAuthVerifierForTesting } from '../src/middleware/auth.js';
import { clearRateLimiterForTesting } from '../src/middleware/rateLimit.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STORE_PATH = path.resolve(__dirname, '../data/marketplace_store.json');

function makeNormalizedDescriptor(seedVal) {
  const raw = Array.from({ length: 128 }, (_, i) => Math.sin(seedVal * 13.37 + i * 0.45));
  const norm = Math.sqrt(raw.reduce((s, v) => s + v * v, 0));
  return raw.map((v) => Number((v / norm).toFixed(6)));
}

function makeSlightlyNoisyDescriptor(baseDesc, noise = 0.008) {
  const raw = baseDesc.map((v, i) => v + (i % 2 === 0 ? noise : -noise));
  const norm = Math.sqrt(raw.reduce((s, v) => s + v * v, 0));
  return raw.map((v) => Number((v / norm).toFixed(6)));
}

function buildValidLiveness(challengeType) {
  return {
    baselineYaw: 0.5,
    peakYaw: challengeType === 'look_left' ? 0.64 : 0.36,
    samplesCount: 6,
    durationMs: 1200,
    faceCountSeries: [1, 1, 1, 1, 1, 1],
  };
}

describe('AgriSphere Face Authentication, Combined Onboarding & Multiple Fields Tests', () => {
  let httpServer;
  let baseUrl;
  let storeBackupRaw = null;
  let storeExisted = false;
  const origEncKey = process.env.DESCRIPTOR_ENCRYPTION_KEY;
  const origTokenSecret = process.env.FACE_TOKEN_SECRET;

  const farmerAToken = 'mock-google-token-farmer-a';
  const farmerBToken = 'mock-google-token-farmer-b';

  const farmerADescriptor = makeNormalizedDescriptor(1.0);
  const farmerBDescriptor = makeNormalizedDescriptor(7.5);

  before(async () => {
    storeExisted = fs.existsSync(STORE_PATH);
    if (storeExisted) {
      storeBackupRaw = fs.readFileSync(STORE_PATH, 'utf8');
    }

    process.env.DESCRIPTOR_ENCRYPTION_KEY = crypto.randomBytes(32).toString('hex');
    process.env.FACE_TOKEN_SECRET = 'test-face-token-hmac-secret-agrisphere-2026';
    process.env.FACE_MATCH_THRESHOLD = '0.45';

    setSupabaseAuthVerifierForTesting(async (token) => {
      if (token === farmerAToken) {
        return {
          id: 'supabase-farmer-a-uuid',
          email: 'farmer.a@example.com',
          email_confirmed_at: new Date().toISOString(),
          app_metadata: { provider: 'google', providers: ['google'] },
          user_metadata: { full_name: 'Farmer A', email_verified: true },
        };
      }
      if (token === farmerBToken) {
        return {
          id: 'supabase-farmer-b-uuid',
          email: 'farmer.b@example.com',
          email_confirmed_at: new Date().toISOString(),
          app_metadata: { provider: 'google', providers: ['google'] },
          user_metadata: { full_name: 'Farmer B', email_verified: true },
        };
      }
      return null;
    });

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
    clearRateLimiterForTesting();

    if (origEncKey === undefined) delete process.env.DESCRIPTOR_ENCRYPTION_KEY;
    else process.env.DESCRIPTOR_ENCRYPTION_KEY = origEncKey;

    if (origTokenSecret === undefined) delete process.env.FACE_TOKEN_SECRET;
    else process.env.FACE_TOKEN_SECRET = origTokenSecret;

    if (storeExisted && storeBackupRaw !== null) {
      fs.writeFileSync(STORE_PATH, storeBackupRaw, 'utf8');
      marketplaceStore.data = JSON.parse(storeBackupRaw);
    }

    if (httpServer) {
      await new Promise((resolve) => httpServer.close(resolve));
    }
  });

  it('fails closed (503) if DESCRIPTOR_ENCRYPTION_KEY is missing', async () => {
    const savedKey = process.env.DESCRIPTOR_ENCRYPTION_KEY;
    delete process.env.DESCRIPTOR_ENCRYPTION_KEY;

    await fetch(`${baseUrl}/auth/google/session`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${farmerAToken}` },
    });

    const res = await fetch(`${baseUrl}/face/challenge`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${farmerAToken}` },
    });
    const body = await res.json();
    assert.equal(res.status, 503);
    assert.equal(body.code, 'FACE_AUTH_NOT_CONFIGURED');

    process.env.DESCRIPTOR_ENCRYPTION_KEY = savedKey;
  });

  it('completes combined profile + AES-256-GCM face enrollment, prevents duplicate enrollment, and blocks unverified field access', async () => {
    // 1. Google sign-in creates user needing combined onboarding
    const sessionRes = await fetch(`${baseUrl}/auth/google/session`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${farmerAToken}` },
    });
    const sessionBody = await sessionRes.json();
    assert.equal(sessionRes.status, 200);
    assert.equal(sessionBody.data.needsCombinedOnboarding, true);
    assert.equal(sessionBody.data.faceEnrolled, false);

    // 2. Field access before enrollment is blocked (403)
    const blockedFields = await fetch(`${baseUrl}/fields`, {
      headers: { Authorization: `Bearer ${farmerAToken}` },
    });
    assert.equal(blockedFields.status, 403);

    // 3. Request server-issued liveness challenge
    const chRes = await fetch(`${baseUrl}/face/challenge`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${farmerAToken}` },
    });
    const chBody = await chRes.json();
    assert.equal(chRes.status, 201);
    const { challengeId, challengeType } = chBody.data;
    assert.ok(['look_left', 'look_right'].includes(challengeType));

    // 4. Reject enrollment with wrong head-movement direction
    const wrongType = challengeType === 'look_left' ? 'look_right' : 'look_left';
    const badLivenessRes = await fetch(`${baseUrl}/face/enroll`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${farmerAToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fullName: 'Ramesh Gowda',
        challengeId,
        descriptor: farmerADescriptor,
        livenessEvidence: buildValidLiveness(wrongType),
        consentAccepted: true,
      }),
    });
    assert.equal(badLivenessRes.status, 400);

    // 5. Issue fresh challenge and complete combined enrollment
    const ch2Res = await fetch(`${baseUrl}/face/challenge`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${farmerAToken}` },
    });
    const ch2 = (await ch2Res.json()).data;

    const enrollRes = await fetch(`${baseUrl}/face/enroll`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${farmerAToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fullName: 'Ramesh Gowda',
        challengeId: ch2.challengeId,
        descriptor: farmerADescriptor,
        livenessEvidence: buildValidLiveness(ch2.challengeType),
        qualityScore: 0.94,
        consentAccepted: true,
      }),
    });
    const enrollBody = await enrollRes.json();
    assert.equal(enrollRes.status, 201);
    assert.equal(enrollBody.data.enrolled, true);
    assert.equal(enrollBody.data.profileCompleted, true);
    assert.equal(enrollBody.data.faceVerifiedForSession, true);
    assert.ok(enrollBody.data.faceSessionToken);
    assert.equal(enrollBody.data.user.full_name, 'Ramesh Gowda');

    // Verify stored template is AES-256-GCM encrypted (no plaintext descriptor)
    const storedEnroll = marketplaceStore.data.face_enrollments.find(
      (e) => e.farmer_id === enrollBody.data.user.id
    );
    assert.ok(storedEnroll);
    const parsedCipher = JSON.parse(storedEnroll.encrypted_template);
    assert.equal(parsedCipher.alg, 'aes-256-gcm');
    assert.ok(parsedCipher.iv && parsedCipher.tag && parsedCipher.data);

    // 6. Duplicate enrollment without reenroll flag is rejected (409)
    const ch3 = (await (await fetch(`${baseUrl}/face/challenge`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${farmerAToken}` },
    })).json()).data;

    const dupRes = await fetch(`${baseUrl}/face/enroll`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${farmerAToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fullName: 'Ramesh Gowda',
        challengeId: ch3.challengeId,
        descriptor: farmerADescriptor,
        livenessEvidence: buildValidLiveness(ch3.challengeType),
        consentAccepted: true,
      }),
    });
    assert.equal(dupRes.status, 409);
  });

  it('verifies returning farmer face, rejects mismatched face, rejects reused/expired tokens, and enforces field ownership', async () => {
    // Returning login without X-Face-Session cannot access /fields (403 FACE_VERIFICATION_REQUIRED)
    const unverifiedRes = await fetch(`${baseUrl}/fields`, {
      headers: { Authorization: `Bearer ${farmerAToken}` },
    });
    const unverifiedBody = await unverifiedRes.json();
    assert.equal(unverifiedRes.status, 403);
    assert.equal(unverifiedBody.code, 'FACE_VERIFICATION_REQUIRED');

    // Mismatched face fails verification (401 FACE_MISMATCH)
    const chMismatch = (await (await fetch(`${baseUrl}/face/challenge`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${farmerAToken}` },
    })).json()).data;

    const mismatchRes = await fetch(`${baseUrl}/face/verify`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${farmerAToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        challengeId: chMismatch.challengeId,
        descriptor: farmerBDescriptor,
        livenessEvidence: buildValidLiveness(chMismatch.challengeType),
      }),
    });
    assert.equal(mismatchRes.status, 401);

    // Reusing the same challenge is blocked (409 CHALLENGE_ALREADY_USED)
    const replayChRes = await fetch(`${baseUrl}/face/verify`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${farmerAToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        challengeId: chMismatch.challengeId,
        descriptor: farmerADescriptor,
        livenessEvidence: buildValidLiveness(chMismatch.challengeType),
      }),
    });
    assert.equal(replayChRes.status, 409);

    // Valid matching face succeeds & issues single-use verificationToken
    const chMatch = (await (await fetch(`${baseUrl}/face/challenge`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${farmerAToken}` },
    })).json()).data;

    const matchRes = await fetch(`${baseUrl}/face/verify`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${farmerAToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        challengeId: chMatch.challengeId,
        descriptor: makeSlightlyNoisyDescriptor(farmerADescriptor),
        livenessEvidence: buildValidLiveness(chMatch.challengeType),
      }),
    });
    const matchBody = await matchRes.json();
    assert.equal(matchRes.status, 200);
    assert.equal(matchBody.data.matched, true);
    const verificationToken = matchBody.data.verificationToken;
    assert.ok(verificationToken);

    // Consume verificationToken once -> get faceSessionToken
    const consumeRes = await fetch(`${baseUrl}/face/token/consume`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${farmerAToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ verificationToken }),
    });
    const consumeBody = await consumeRes.json();
    assert.equal(consumeRes.status, 200);
    const faceSessionA = consumeBody.data.faceSessionToken;
    assert.ok(faceSessionA);

    // Reusing the same verificationToken is rejected (409 FACE_TOKEN_REUSED)
    const reuseRes = await fetch(`${baseUrl}/face/token/consume`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${farmerAToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ verificationToken }),
    });
    assert.equal(reuseRes.status, 409);

    // Register multiple fields for Farmer A
    const f1Res = await fetch(`${baseUrl}/fields`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${farmerAToken}`,
        'X-Face-Session': faceSessionA,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fieldName: 'Field 1 — Mangaluru',
        address: 'Mangaluru, Dakshina Kannada, Karnataka',
        latitude: 12.9141,
        longitude: 74.856,
        district: 'Dakshina Kannada',
        state: 'Karnataka',
        cropName: 'Arecanut',
        areaAcres: 3.2,
        isActive: true,
      }),
    });
    const f1Body = await f1Res.json();
    assert.equal(f1Res.status, 201);
    assert.equal(f1Body.data.field.is_active, true);
    const field1Id = f1Body.data.field.id;

    const f2Res = await fetch(`${baseUrl}/fields`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${farmerAToken}`,
        'X-Face-Session': faceSessionA,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fieldName: 'Field 2 — Bantwal',
        address: 'Bantwal, Dakshina Kannada, Karnataka',
        latitude: 12.8911,
        longitude: 75.0347,
        district: 'Dakshina Kannada',
        state: 'Karnataka',
        cropName: 'Paddy',
        areaAcres: 2.0,
        isActive: false,
      }),
    });
    const f2Body = await f2Res.json();
    assert.equal(f2Res.status, 201);
    const field2Id = f2Body.data.field.id;

    // Switch active field to Field 2
    const actRes = await fetch(`${baseUrl}/fields/${field2Id}/activate`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${farmerAToken}`,
        'X-Face-Session': faceSessionA,
      },
    });
    const actBody = await actRes.json();
    assert.equal(actRes.status, 200);
    assert.equal(actBody.data.activeField.id, field2Id);

    // Enroll Farmer B and verify Farmer B cannot access Farmer A's fields (403)
    await fetch(`${baseUrl}/auth/google/session`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${farmerBToken}` },
    });
    const chB = (await (await fetch(`${baseUrl}/face/challenge`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${farmerBToken}` },
    })).json()).data;
    const enrollB = (await (await fetch(`${baseUrl}/face/enroll`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${farmerBToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fullName: 'Suresh Nair',
        challengeId: chB.challengeId,
        descriptor: farmerBDescriptor,
        livenessEvidence: buildValidLiveness(chB.challengeType),
        consentAccepted: true,
      }),
    })).json()).data;

    const crossRead = await fetch(`${baseUrl}/fields/${field1Id}`, {
      headers: {
        Authorization: `Bearer ${farmerBToken}`,
        'X-Face-Session': enrollB.faceSessionToken,
      },
    });
    assert.equal(crossRead.status, 403);

    const crossDelete = await fetch(`${baseUrl}/fields/${field1Id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${farmerBToken}`,
        'X-Face-Session': enrollB.faceSessionToken,
      },
    });
    assert.equal(crossDelete.status, 403);

    // Deleting active field (field2Id) clears activeField (does not auto-select field1Id)
    const delField2Res = await fetch(`${baseUrl}/fields/${field2Id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${farmerAToken}`,
        'X-Face-Session': faceSessionA,
      },
    });
    const delField2Body = await delField2Res.json();
    assert.equal(delField2Res.status, 200);
    assert.equal(delField2Body.data.wasActive, true);
    assert.equal(delField2Body.data.activeField, null);
    assert.equal(delField2Body.data.fields.length, 1);
    assert.equal(delField2Body.data.fields[0].id, field1Id);

    // Deleting the last remaining field leaves 0 fields
    const delField1Res = await fetch(`${baseUrl}/fields/${field1Id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${farmerAToken}`,
        'X-Face-Session': faceSessionA,
      },
    });
    const delField1Body = await delField1Res.json();
    assert.equal(delField1Res.status, 200);
    assert.equal(delField1Body.data.fields.length, 0);

    // Delete Account requires face verification (403 without X-Face-Session)
    const unverifiedDelAcct = await fetch(`${baseUrl}/profile/account`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${farmerAToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ confirmationText: 'DELETE' }),
    });
    assert.equal(unverifiedDelAcct.status, 403);

    // Delete Account requires confirmationText: 'DELETE'
    const badConfirmDelAcct = await fetch(`${baseUrl}/profile/account`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${farmerAToken}`,
        'X-Face-Session': faceSessionA,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ confirmationText: 'wrong' }),
    });
    assert.equal(badConfirmDelAcct.status, 400);

    // Delete Account succeeds with X-Face-Session + confirmationText: 'DELETE'
    const delAcctRes = await fetch(`${baseUrl}/profile/account`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${farmerAToken}`,
        'X-Face-Session': faceSessionA,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ confirmationText: 'DELETE' }),
    });
    const delAcctBody = await delAcctRes.json();
    assert.equal(delAcctRes.status, 200);
    assert.equal(delAcctBody.data.deleted, true);

    // Verify Farmer A's face enrollment, profile completion, and fields were removed
    const afterDelMe = await fetch(`${baseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${farmerAToken}` },
    });
    const afterDelMeBody = await afterDelMe.json();
    assert.equal(afterDelMe.status, 200);
    assert.equal(afterDelMeBody.data.faceEnrolled, false);
    assert.equal(afterDelMeBody.data.fieldCount, 0);
  });

  it('maps Google user UUID consistently, rejects mismatched farmer IDs, and persists fields across re-login', async () => {
    const { createFieldForFarmer } = await import('../src/services/fieldRepository.js');
    const farmerCToken = 'sb-token-farmer-c-uuid';
    const farmerCId = crypto.randomUUID();
    const farmerCEmail = `farmer.c.${Date.now()}@gmail.com`;

    // Register Farmer C in mock verifier
    setSupabaseAuthVerifierForTesting(async (token) => {
      if (token === farmerCToken) {
        return {
          id: farmerCId,
          email: farmerCEmail,
          email_confirmed_at: '2026-01-01T00:00:00Z',
          app_metadata: { provider: 'google', providers: ['google'] },
          user_metadata: { full_name: 'Suresh Patil', email_verified: true },
        };
      }
      throw new Error('Unexpected test token');
    });

    // 1. New Google user session creates profile keyed by exact Supabase UUID
    const session1 = await fetch(`${baseUrl}/auth/google/session`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${farmerCToken}` },
    });
    const session1Body = await session1.json();
    assert.equal(session1.status, 200);
    assert.equal(session1Body.data.user.id, farmerCId);

    // 2. Complete combined onboarding + face enrollment
    const ch = (await (await fetch(`${baseUrl}/face/challenge`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${farmerCToken}` },
    })).json()).data;

    const enrollRes = await fetch(`${baseUrl}/face/enroll`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${farmerCToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fullName: 'Suresh Patil',
        challengeId: ch.challengeId,
        descriptor: farmerADescriptor,
        livenessEvidence: buildValidLiveness(ch.challengeType),
        consentAccepted: true,
      }),
    });
    const enrollBody = await enrollRes.json();
    assert.equal(enrollRes.status, 201);
    const faceSessionC1 = enrollBody.data.faceSessionToken;

    // 3. Reject mismatched farmer ID (e.g. if user.id !== supabaseAuthUid)
    await assert.rejects(
      () =>
        createFieldForFarmer(
          farmerCId,
          {
            fieldName: 'Mismatched Field',
            address: 'Test Village',
            latitude: 12.900102,
            longitude: 74.986123,
          },
          null,
          { supabaseAuthUid: crypto.randomUUID() }
        ),
      (err) => err.code === 'FARMER_ID_MISMATCH' && err.statusCode === 403
    );

    // 4. Register field 'Ram' with matching profile UUID
    const createRes = await fetch(`${baseUrl}/fields`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${farmerCToken}`,
        'X-Face-Session': faceSessionC1,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fieldName: 'Ram',
        address: 'Bantwal, Dakshina Kannada, Karnataka',
        latitude: 12.900102,
        longitude: 74.986123,
        cropName: 'Arecanut',
        areaAcres: 2.5,
        isActive: true,
      }),
    });
    const createBody = await createRes.json();
    assert.equal(createRes.status, 201);
    assert.equal(createBody.data.field.farmer_id, farmerCId);
    assert.equal(createBody.data.field.field_name, 'Ram');

    // 5. Simulate sign-out & fresh Google sign-in: existing profile & fieldCount are retrieved
    const session2 = await fetch(`${baseUrl}/auth/google/session`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${farmerCToken}` },
    });
    const session2Body = await session2.json();
    assert.equal(session2.status, 200);
    assert.equal(session2Body.data.user.id, farmerCId);
    assert.equal(session2Body.data.fieldCount, 1);
    assert.equal(session2Body.data.faceEnrolled, true);
    assert.equal(session2Body.data.profileCompleted, true);
    assert.equal(session2Body.data.needsCombinedOnboarding, false);
    assert.equal(session2Body.data.faceVerifiedForSession, false);

    // Verify face for new session and confirm 'Ram' is returned by GET /fields
    const ch2 = (await (await fetch(`${baseUrl}/face/challenge`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${farmerCToken}` },
    })).json()).data;

    const verifyRes = await fetch(`${baseUrl}/face/verify`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${farmerCToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        challengeId: ch2.challengeId,
        descriptor: farmerADescriptor,
        livenessEvidence: buildValidLiveness(ch2.challengeType),
      }),
    });
    const verifyBody = await verifyRes.json();
    const consumeRes = await fetch(`${baseUrl}/face/token/consume`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${farmerCToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ verificationToken: verifyBody.data.verificationToken }),
    });
    const consumeBody = await consumeRes.json();
    const faceSessionC2 = consumeBody.data.faceSessionToken;

    const listRes = await fetch(`${baseUrl}/fields`, {
      headers: {
        Authorization: `Bearer ${farmerCToken}`,
        'X-Face-Session': faceSessionC2,
      },
    });
    const listBody = await listRes.json();
    assert.equal(listRes.status, 200);
    assert.equal(listBody.data.fields.length, 1);
    assert.equal(listBody.data.fields[0].field_name, 'Ram');
    assert.equal(listBody.data.fields[0].farmer_id, farmerCId);
  });
});
