import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { findNearbyAgriculturalPlaces } from '../src/services/nearbyPlacesService.js';

describe('Overpass nearby provider integration', () => {
  it('rejects missing, empty, nonnumeric, and out-of-range coordinates before making a request', async () => {
    const originalFetch = globalThis.fetch;
    let calls = 0;
    globalThis.fetch = async () => { calls += 1; throw new Error('Unexpected Overpass request'); };
    try {
      for (const [latitude, longitude] of [
        [null, 12], [undefined, 12], ['', 12], ['  ', 12], [12, null], [12, undefined], [12, ''],
        [Number.NaN, 12], ['not-a-number', 12], [-91, 12], [91, 12], [12, -181], [12, 181],
      ]) {
        assert.deepEqual(await findNearbyAgriculturalPlaces(latitude, longitude, 30, 'equipment'), []);
      }
      assert.equal(calls, 0);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('exhausts limited retries/endpoints for HTTP 502 and rejects cleanly', async () => {
    const originalFetch = globalThis.fetch;
    let calls = 0;
    globalThis.fetch = async () => { calls += 1; return { ok: false, status: 502 }; };
    try {
      await assert.rejects(findNearbyAgriculturalPlaces(12.001, 74.001, 27, 'equipment'), /502/);
      assert.equal(calls, 4);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('rejects malformed Overpass responses instead of treating them as empty listings', async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => ({ ok: true, json: async () => ({ elements: 'invalid' }) });
    try {
      await assert.rejects(findNearbyAgriculturalPlaces(12.002, 74.002, 26, 'equipment'), /invalid response/i);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
