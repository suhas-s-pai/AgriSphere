import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';

describe('AgriSphere Marketplace Active-Field Geo-Filtering Tests', () => {
  let server;
  let baseUrl;

  before(async () => {
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}/api/v1/marketplace`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('excludes Bengaluru (830+ km) and all distant listings when active field is Mumbai (19.0760, 72.8777)', async () => {
    // Even without explicit maxDistanceKm, backend must enforce 30 km nearby default
    const buyersRes = await fetch(`${baseUrl}/buyers/discover?crop=All&userLat=19.0760&userLng=72.8777&sortBy=distance`);
    const buyersBody = await buyersRes.json();
    assert.equal(buyersRes.status, 200);
    assert.equal(buyersBody.data.buyers.length, 0);

    const prodRes = await fetch(`${baseUrl}/products?userLat=19.0760&userLng=72.8777&sort=distance`);
    const prodBody = await prodRes.json();
    assert.equal(prodRes.status, 200);
    assert.equal(prodBody.data.length, 0);

    const shopRes = await fetch(`${baseUrl}/shops?userLat=19.0760&userLng=72.8777`);
    const shopBody = await shopRes.json();
    assert.equal(shopRes.status, 200);
    assert.equal(shopBody.data.length, 0);
  });

  it('returns only listings within 30 km for Mangaluru, Bantwal, and Belagavi', async () => {
    const locations = [
      { name: 'Mangaluru', lat: 12.9141, lng: 74.8560, minBuyers: 1, minProducts: 0, minShops: 0 },
      { name: 'Bantwal', lat: 12.8900, lng: 75.0340, minBuyers: 1, minProducts: 0, minShops: 0 },
      { name: 'Belagavi', lat: 15.8497, lng: 74.4977, minBuyers: 1, minProducts: 1, minShops: 1 },
    ];

    for (const loc of locations) {
      const bRes = await fetch(`${baseUrl}/buyers/discover?crop=All&userLat=${loc.lat}&userLng=${loc.lng}&maxDistanceKm=30&sortBy=distance`);
      const bBody = await bRes.json();
      assert.equal(bRes.status, 200);
      assert.ok(bBody.data.buyers.length >= loc.minBuyers, `${loc.name} buyers count`);
      for (const buyer of bBody.data.buyers) {
        assert.ok(buyer.distanceKm != null && buyer.distanceKm <= 30, `${loc.name} buyer ${buyer.name} within 30 km`);
      }

      const pRes = await fetch(`${baseUrl}/products?userLat=${loc.lat}&userLng=${loc.lng}&maxDistanceKm=30&sort=distance`);
      const pBody = await pRes.json();
      assert.equal(pRes.status, 200);
      assert.ok(pBody.data.length >= loc.minProducts, `${loc.name} products count`);
      for (const prod of pBody.data) {
        assert.ok(prod.distanceKm != null && prod.distanceKm <= 30, `${loc.name} product ${prod.title} within 30 km`);
      }

      const sRes = await fetch(`${baseUrl}/shops?userLat=${loc.lat}&userLng=${loc.lng}&maxDistanceKm=30`);
      const sBody = await sRes.json();
      assert.equal(sRes.status, 200);
      assert.ok(sBody.data.length >= loc.minShops, `${loc.name} shops count`);
      for (const shop of sBody.data) {
        assert.ok(shop.distanceKm != null && shop.distanceKm <= 30, `${loc.name} shop ${shop.name} within 30 km`);
      }
    }
  });

  it('requires coordinates for nearby buyer discovery and keeps nationwide browsing separate', async () => {
    const noLocRes = await fetch(`${baseUrl}/buyers/discover?crop=All`);
    const noLocBody = await noLocRes.json();
    assert.equal(noLocRes.status, 200);
    assert.equal(noLocBody.data.requiresLocation, true);
    assert.equal(noLocBody.data.buyers.length, 0);

    const nationwideRes = await fetch(`${baseUrl}/buyers/discover?crop=All&userLat=19.0760&userLng=72.8777&nationwide=true`);
    const nationwideBody = await nationwideRes.json();
    assert.equal(nationwideRes.status, 200);
    assert.ok(nationwideBody.data.buyers.length > 0, 'Nationwide browsing returns all listings');
  });
});
