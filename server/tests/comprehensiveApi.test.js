import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import app from '../src/app.js';
import marketplaceStore from '../src/db/marketplaceStore.js';
import { setSupabaseAuthVerifierForTesting } from '../src/middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STORE_PATH = path.resolve(__dirname, '../data/marketplace_store.json');

describe('AgriSphere Comprehensive Google Auth, Marketplace & Endpoint Tests', () => {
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

  it('TEST 1: verifies Google OAuth session sync, onboarding, /auth/me, and logout', async () => {
    const authId = '33333333-3333-4333-8333-333333333333';
    const googleToken = 'google-qa-session-token';
    const email = `farmer_qa_${Date.now()}@gmail.com`;

    setSupabaseAuthVerifierForTesting(async (tok) => {
      if (tok !== googleToken) return null;
      return {
        id: authId,
        email,
        email_confirmed_at: '2026-11-26T00:00:00.000Z',
        app_metadata: { provider: 'google', providers: ['google'] },
        user_metadata: {
          full_name: 'QA Google Farmer',
          avatar_url: 'https://lh3.googleusercontent.com/a/qa',
          email_verified: true,
        },
      };
    });

    const syncRes = await fetch(`${baseUrl}/auth/google/session`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${googleToken}` },
    });
    assert.equal(syncRes.status, 200);
    const syncBody = await syncRes.json();
    assert.equal(syncBody.data.user.email, email);
    assert.equal(syncBody.data.user.password_hash, undefined);
    assert.equal(syncBody.data.needsOnboarding, true);

    const onbRes = await fetch(`${baseUrl}/auth/onboarding`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${googleToken}` },
      body: JSON.stringify({ accountType: 'farmer', district: 'Belagavi', state: 'Karnataka' }),
    });
    assert.equal(onbRes.status, 200);
    const onbBody = await onbRes.json();
    assert.equal(onbBody.data.user.role, 'farmer');
    assert.ok(onbBody.data.sellerProfile);

    const meRes = await fetch(`${baseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${googleToken}` },
    });
    assert.equal(meRes.status, 200);
    assert.equal((await meRes.json()).data.user.email, email);

    const noTokenMeRes = await fetch(`${baseUrl}/auth/me`);
    assert.equal(noTokenMeRes.status, 401);

    const badTokenMeRes = await fetch(`${baseUrl}/auth/me`, {
      headers: { Authorization: 'Bearer invalid.token.value' },
    });
    assert.ok([401, 403].includes(badTokenMeRes.status));

    const logoutRes = await fetch(`${baseUrl}/auth/logout`, { method: 'POST' });
    assert.equal(logoutRes.status, 200);
  });

  it('TEST 5: verifies marketplace listings, browsing, cart, enquiries, orders, and role permissions', async () => {
    const suffix = Date.now();
    const farmerToken = 'google-mkt-farmer';
    const buyerToken = 'google-mkt-buyer';

    setSupabaseAuthVerifierForTesting(async (tok) => {
      if (tok === farmerToken) {
        return {
          id: '44444444-4444-4444-8444-444444444444',
          email: `seller_qa_${suffix}@gmail.com`,
          email_confirmed_at: '2026-11-26T00:00:00.000Z',
          app_metadata: { provider: 'google', providers: ['google'] },
          user_metadata: { full_name: 'Seller Farmer QA', email_verified: true },
        };
      }
      if (tok === buyerToken) {
        return {
          id: '55555555-5555-4555-8555-555555555555',
          email: `buyer_qa_${suffix}@gmail.com`,
          email_confirmed_at: '2026-11-26T00:00:00.000Z',
          app_metadata: { provider: 'google', providers: ['google'] },
          user_metadata: { full_name: 'Buyer QA', email_verified: true },
        };
      }
      return null;
    });

    await fetch(`${baseUrl}/auth/google/session`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${farmerToken}` },
    });
    await fetch(`${baseUrl}/auth/onboarding`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${farmerToken}` },
      body: JSON.stringify({ accountType: 'farmer', district: 'Belagavi' }),
    });

    await fetch(`${baseUrl}/auth/google/session`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${buyerToken}` },
    });
    await fetch(`${baseUrl}/auth/onboarding`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${buyerToken}` },
      body: JSON.stringify({ accountType: 'buyer', district: 'Belagavi' }),
    });

    const catsRes = await fetch(`${baseUrl}/marketplace/products/categories`);
    assert.equal(catsRes.status, 200);
    assert.ok((await catsRes.json()).count >= 1);

    const buyerCreateProd = await fetch(`${baseUrl}/marketplace/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${buyerToken}` },
      body: JSON.stringify({
        category_id: 'cat-produce',
        title: 'Unauthorized Buyer Listing',
        price: 100,
        unit: 'kg',
      }),
    });
    assert.equal(buyerCreateProd.status, 403);

    const createProdRes = await fetch(`${baseUrl}/marketplace/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${farmerToken}` },
      body: JSON.stringify({
        category_id: 'cat-produce',
        title: `QA Organic Onion Lot ${suffix}`,
        description: 'Freshly cured red onions for QA testing.',
        price: 35,
        unit: 'kg',
        min_order_quantity: 1,
        initial_stock: 20,
        is_harvested_produce: true,
        crop_name: 'Onion',
      }),
    });
    assert.equal(createProdRes.status, 201);
    const createdProduct = (await createProdRes.json()).data;

    const listRes = await fetch(`${baseUrl}/marketplace/products?search=${encodeURIComponent(String(suffix))}&nationwide=true`);
    assert.equal(listRes.status, 200);
    assert.equal((await listRes.json()).count, 1);

    const detailRes = await fetch(`${baseUrl}/marketplace/products/${createdProduct.id}`);
    assert.equal(detailRes.status, 200);

    const addCartRes = await fetch(`${baseUrl}/marketplace/cart/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${buyerToken}` },
      body: JSON.stringify({ productId: createdProduct.id, quantity: 3 }),
    });
    assert.equal(addCartRes.status, 200);

    const updateCartRes = await fetch(`${baseUrl}/marketplace/cart/update`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${buyerToken}` },
      body: JSON.stringify({ productId: createdProduct.id, quantity: 5 }),
    });
    assert.equal(updateCartRes.status, 200);

    const exceedCartRes = await fetch(`${baseUrl}/marketplace/cart/update`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${buyerToken}` },
      body: JSON.stringify({ productId: createdProduct.id, quantity: 999 }),
    });
    assert.equal(exceedCartRes.status, 400);

    const getCartRes = await fetch(`${baseUrl}/marketplace/cart`, {
      headers: { Authorization: `Bearer ${buyerToken}` },
    });
    assert.equal((await getCartRes.json()).data.subtotal, 175);

    const createOrderRes = await fetch(`${baseUrl}/marketplace/orders/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${buyerToken}` },
      body: JSON.stringify({
        items: [{ product_id: createdProduct.id, quantity: 5 }],
        shipping_address: {
          recipient_name: 'Buyer QA',
          address_line1: '12 Main Road',
          district: 'Belagavi',
          pincode: '590001',
        },
        payment_method: 'cod',
      }),
    });
    assert.equal(createOrderRes.status, 201);
    const order = (await createOrderRes.json()).data[0];

    const buyerSellerOrders = await fetch(`${baseUrl}/marketplace/orders/seller`, {
      headers: { Authorization: `Bearer ${buyerToken}` },
    });
    assert.equal(buyerSellerOrders.status, 403);

    const sellerOrdersRes = await fetch(`${baseUrl}/marketplace/orders/seller`, {
      headers: { Authorization: `Bearer ${farmerToken}` },
    });
    assert.equal(sellerOrdersRes.status, 200);
    assert.ok((await sellerOrdersRes.json()).data.some((o) => o.id === order.id));

    const buyerAdminRes = await fetch(`${baseUrl}/marketplace/admin/stats`, {
      headers: { Authorization: `Bearer ${buyerToken}` },
    });
    assert.equal(buyerAdminRes.status, 403);
  });

  it('TEST 7: verifies health, disease key check, shops, and 404 handling', async () => {
    const healthRes = await fetch(`${baseUrl}/health`);
    assert.equal(healthRes.status, 200);
    assert.equal((await healthRes.json()).status, 'ok');

    const diseaseRes = await fetch(`${baseUrl}/diseases/detect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ crop: 'Tomato' }),
    });
    assert.equal(diseaseRes.status, 200);
    assert.equal((await diseaseRes.json()).status, 'api_key_required');

    const shopsRes = await fetch(`${baseUrl}/marketplace/shops?nationwide=true`);
    assert.equal(shopsRes.status, 200);
    assert.ok((await shopsRes.json()).count > 0);

    const notFoundRes = await fetch(`${baseUrl}/non-existent-endpoint`);
    assert.equal(notFoundRes.status, 404);
    assert.equal((await notFoundRes.json()).error.code, 'ROUTE_NOT_FOUND');
  });
});
