import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import jwt from 'jsonwebtoken';

import app from '../src/app.js';
import marketplaceStore from '../src/db/marketplaceStore.js';
import {
  generateToken,
  setSupabaseAuthVerifierForTesting,
} from '../src/middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STORE_PATH = path.resolve(__dirname, '../data/marketplace_store.json');

describe('AgriSphere Google OAuth Authentication & Migration Tests', () => {
  let httpServer;
  let baseUrl;
  let storeBackupRaw = null;
  let storeExisted = false;
  let origEnv = {};

  before(async () => {
    storeExisted = fs.existsSync(STORE_PATH);
    if (storeExisted) {
      storeBackupRaw = fs.readFileSync(STORE_PATH, 'utf8');
    }

    origEnv = {
      ALLOW_LEGACY_PASSWORD_AUTH: process.env.ALLOW_LEGACY_PASSWORD_AUTH,
      ALLOW_LEGACY_JWT_SESSIONS: process.env.ALLOW_LEGACY_JWT_SESSIONS,
    };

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

    for (const [k, v] of Object.entries(origEnv)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }

    if (storeExisted && storeBackupRaw !== null) {
      fs.writeFileSync(STORE_PATH, storeBackupRaw, 'utf8');
      marketplaceStore.data = JSON.parse(storeBackupRaw);
    }

    if (httpServer) {
      await new Promise((resolve) => httpServer.close(resolve));
    }
  });

  beforeEach(() => {
    delete process.env.ALLOW_LEGACY_PASSWORD_AUTH;
    delete process.env.ALLOW_LEGACY_JWT_SESSIONS;
    setSupabaseAuthVerifierForTesting(null);
  });

  it('disables legacy password endpoints by default (410) while preserving existing user records', async () => {
    const existingPatil = marketplaceStore.findUserByEmailOrPhone('patil@farm.karnataka.in');
    assert.ok(existingPatil);
    assert.ok(existingPatil.password_hash);

    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'patil@farm.karnataka.in', password: 'password123' }),
    });
    assert.equal(loginRes.status, 410);
    assert.equal((await loginRes.json()).code, 'PASSWORD_AUTH_DISABLED');

    const regRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ full_name: 'Test', email: 't@example.com', password: 'password123' }),
    });
    assert.equal(regRes.status, 410);

    const forgotRes = await fetch(`${baseUrl}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'patil@farm.karnataka.in' }),
    });
    assert.equal(forgotRes.status, 410);

    // Existing account and password_hash remain untouched in database
    const stillExists = marketplaceStore.findUserById(existingPatil.id);
    assert.ok(stillExists);
    assert.equal(stillExists.password_hash, existingPatil.password_hash);
  });

  it('matches existing user by normalized verified Google email without creating duplicates or changing role/ID', async () => {
    const existingPatil = marketplaceStore.findUserByEmailOrPhone('patil@farm.karnataka.in');
    const existingSeller = marketplaceStore.findSellerProfileByUserId(existingPatil.id);
    const initialUserCount = marketplaceStore.data.users.length;
    const supabaseAuthUuid = crypto.randomUUID();

    setSupabaseAuthVerifierForTesting(async (token) => {
      assert.equal(token, 'google-token-existing-patil');
      return {
        id: supabaseAuthUuid,
        email: '  PATIL@Farm.Karnataka.IN  ',
        email_confirmed_at: '2026-11-26T00:00:00.000Z',
        app_metadata: { provider: 'google', providers: ['google'] },
        user_metadata: {
          full_name: 'Basavaraj Patil',
          avatar_url: 'https://lh3.googleusercontent.com/a/patil-avatar',
          email_verified: true,
        },
      };
    });

    const res = await fetch(`${baseUrl}/auth/google/session`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer google-token-existing-patil',
      },
      // Intentionally send spoofed body fields to prove backend ignores frontend claims
      body: JSON.stringify({
        userId: 'evil-override-id',
        role: 'admin',
        email: 'admin@agrisphere.org',
      }),
    });

    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.data.user.id, existingPatil.id);
    assert.equal(body.data.user.role, existingPatil.role);
    assert.equal(body.data.user.email, 'patil@farm.karnataka.in');
    assert.equal(body.data.user.avatar_url, 'https://lh3.googleusercontent.com/a/patil-avatar');
    assert.equal(body.data.user.password_hash, undefined);
    assert.equal(body.data.needsOnboarding, false);
    assert.equal(body.data.sellerProfile.id, existingSeller.id);
    assert.equal(marketplaceStore.data.users.length, initialUserCount);
  });

  it('creates new Google user once, supports first-time onboarding for Farmer/Shop/FPO/Buyer, and prevents duplicates', async () => {
    const newAuthId = crypto.randomUUID();
    const newEmail = `new.google.farmer.${Date.now()}@gmail.com`;

    setSupabaseAuthVerifierForTesting(async (token) => {
      if (token !== 'google-token-new-user') return null;
      return {
        id: newAuthId,
        email: newEmail,
        email_confirmed_at: '2026-11-26T00:00:00.000Z',
        app_metadata: { provider: 'google', providers: ['google'] },
        user_metadata: {
          full_name: 'Anand Kulkarni',
          avatar_url: 'https://lh3.googleusercontent.com/a/anand',
          email_verified: true,
        },
      };
    });

    // 1. First Google login -> creates profile once with needsOnboarding=true
    const res1 = await fetch(`${baseUrl}/auth/google/session`, {
      method: 'POST',
      headers: { Authorization: 'Bearer google-token-new-user' },
    });
    assert.equal(res1.status, 200);
    const body1 = await res1.json();
    assert.equal(body1.data.user.id, newAuthId);
    assert.equal(body1.data.user.full_name, 'Anand Kulkarni');
    assert.equal(body1.data.user.avatar_url, 'https://lh3.googleusercontent.com/a/anand');
    assert.equal(body1.data.needsOnboarding, true);
    assert.equal(body1.data.sellerProfile, null);

    const countAfterFirst = marketplaceStore.data.users.length;

    // 2. Signing in again before onboarding does NOT create duplicate user
    const res2 = await fetch(`${baseUrl}/auth/google/session`, {
      method: 'POST',
      headers: { Authorization: 'Bearer google-token-new-user' },
    });
    assert.equal(res2.status, 200);
    assert.equal(marketplaceStore.data.users.length, countAfterFirst);

    // 3. Admin role cannot be selected in onboarding (400)
    const badRoleRes = await fetch(`${baseUrl}/auth/onboarding`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer google-token-new-user',
      },
      body: JSON.stringify({ accountType: 'admin' }),
    });
    assert.equal(badRoleRes.status, 400);

    // 4. Complete onboarding as Farmer -> creates sellerProfile once & sets needsOnboarding=false
    const onbRes = await fetch(`${baseUrl}/auth/onboarding`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer google-token-new-user',
      },
      body: JSON.stringify({
        accountType: 'farmer',
        district: 'Belagavi',
        state: 'Karnataka',
        business_name: 'Kulkarni Organic Farm',
      }),
    });
    assert.equal(onbRes.status, 200);
    const onbBody = await onbRes.json();
    assert.equal(onbBody.data.user.role, 'farmer');
    assert.equal(onbBody.data.needsOnboarding, false);
    assert.ok(onbBody.data.sellerProfile);
    assert.equal(onbBody.data.sellerProfile.business_name, 'Kulkarni Organic Farm');

    const sellerCount = marketplaceStore.data.seller_profiles.length;

    // 5. Re-running onboarding or signing in again never creates duplicate seller profile
    const reOnbRes = await fetch(`${baseUrl}/auth/onboarding`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer google-token-new-user',
      },
      body: JSON.stringify({ accountType: 'shop' }),
    });
    assert.equal(reOnbRes.status, 200);
    assert.equal(marketplaceStore.data.seller_profiles.length, sellerCount);
  });

  it('rejects unverified Google emails, non-Google providers, and halts on ambiguous account matches', async () => {
    // 1. Unverified email
    setSupabaseAuthVerifierForTesting(async () => ({
      id: crypto.randomUUID(),
      email: 'unverified@gmail.com',
      email_confirmed_at: null,
      app_metadata: { provider: 'google', providers: ['google'] },
      user_metadata: { email_verified: false },
    }));

    const unverifiedRes = await fetch(`${baseUrl}/auth/google/session`, {
      method: 'POST',
      headers: { Authorization: 'Bearer unverified-token' },
    });
    assert.equal(unverifiedRes.status, 403);
    assert.equal((await unverifiedRes.json()).code, 'EMAIL_NOT_VERIFIED');

    // 2. Non-Google provider
    setSupabaseAuthVerifierForTesting(async () => ({
      id: crypto.randomUUID(),
      email: 'pwuser@example.com',
      email_confirmed_at: '2026-11-26T00:00:00.000Z',
      app_metadata: { provider: 'email', providers: ['email'] },
      user_metadata: {},
    }));

    const nonGoogleRes = await fetch(`${baseUrl}/auth/google/session`, {
      method: 'POST',
      headers: { Authorization: 'Bearer email-provider-token' },
    });
    assert.equal(nonGoogleRes.status, 403);
    assert.equal((await nonGoogleRes.json()).code, 'PROVIDER_NOT_ALLOWED');

    // 3. Ambiguous account match: duplicate email accounts in store
    const dupEmail = `dup_${Date.now()}@gmail.com`;
    marketplaceStore.createUser({ full_name: 'Dup 1', email: dupEmail, role: 'buyer' });
    marketplaceStore.createUser({ full_name: 'Dup 2', email: dupEmail, role: 'farmer' });

    const beforeLen = marketplaceStore.data.users.length;
    setSupabaseAuthVerifierForTesting(async () => ({
      id: crypto.randomUUID(),
      email: dupEmail,
      email_confirmed_at: '2026-11-26T00:00:00.000Z',
      app_metadata: { provider: 'google', providers: ['google'] },
      user_metadata: { email_verified: true },
    }));

    const ambigRes = await fetch(`${baseUrl}/auth/google/session`, {
      method: 'POST',
      headers: { Authorization: 'Bearer dup-token' },
    });
    assert.equal(ambigRes.status, 409);
    assert.equal((await ambigRes.json()).code, 'ACCOUNT_MATCH_AMBIGUOUS');
    assert.equal(marketplaceStore.data.users.length, beforeLen);
  });

  it('preserves compatibility for active pre-migration JWT sessions during staged cutover', async () => {
    const patil = marketplaceStore.findUserByEmailOrPhone('patil@farm.karnataka.in');
    const legacyToken = generateToken({ userId: patil.id, role: patil.role, email: patil.email });

    const meRes = await fetch(`${baseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${legacyToken}` },
    });
    assert.equal(meRes.status, 200);
    assert.equal((await meRes.json()).data.user.id, patil.id);
  });

  it('never throws "invalid algorithm" when given an ES256 Supabase token (both on rejected/invalid tokens and valid verified tokens)', async () => {
    const { privateKey } = crypto.generateKeyPairSync('ec', {
      namedCurve: 'prime256v1',
    });

    const es256SupabaseToken = jwt.sign(
      {
        sub: crypto.randomUUID(),
        email: 'es256.farmer@gmail.com',
        iss: 'https://example.supabase.co/auth/v1',
      },
      privateKey,
      { algorithm: 'ES256', expiresIn: '1h' }
    );

    // 1. When Supabase verifier rejects the ES256 token, backend must return 401 (not "invalid algorithm" 403)
    setSupabaseAuthVerifierForTesting(async () => null);
    const rejectedGoogleRes = await fetch(`${baseUrl}/auth/google/session`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${es256SupabaseToken}` },
    });
    assert.equal(rejectedGoogleRes.status, 401);
    const rejectedBody = await rejectedGoogleRes.json();
    assert.equal(rejectedBody.code, 'SUPABASE_TOKEN_INVALID');
    assert.equal(rejectedBody.message.includes('invalid algorithm'), false);

    const rejectedMeRes = await fetch(`${baseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${es256SupabaseToken}` },
    });
    assert.equal(rejectedMeRes.status, 401);
    const rejectedMeBody = await rejectedMeRes.json();
    assert.equal(rejectedMeBody.message.includes('invalid algorithm'), false);

    // 2. When Supabase verifier validates the ES256 token, /google/session succeeds cleanly
    const subId = crypto.randomUUID();
    setSupabaseAuthVerifierForTesting(async (tok) => {
      assert.equal(tok, es256SupabaseToken);
      return {
        id: subId,
        email: 'es256.farmer@gmail.com',
        email_confirmed_at: '2026-11-26T00:00:00.000Z',
        app_metadata: { provider: 'google', providers: ['google'] },
        user_metadata: {
          full_name: 'ES256 Google Farmer',
          avatar_url: 'https://lh3.googleusercontent.com/a/es256',
          email_verified: true,
        },
      };
    });

    const okRes = await fetch(`${baseUrl}/auth/google/session`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${es256SupabaseToken}` },
    });
    assert.equal(okRes.status, 200);
    const okBody = await okRes.json();
    assert.equal(okBody.data.user.email, 'es256.farmer@gmail.com');
    assert.equal(okBody.data.needsOnboarding, true);
  });
});
