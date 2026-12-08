import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getFieldCoordinates, resolveActiveField } from '../src/utils/activeField.js';

describe('active field resolution and coordinate propagation', () => {
  const fields = [
    { id: 'mumbai', field_name: 'Ram', latitude: '18.9582348', longitude: '72.831955' },
    { id: 'mangaluru', field_name: 'Coastal', latitude: 12.9141, longitude: 74.856 },
    { id: 'bantwal', field_name: 'Bantwal', latitude: 12.89, longitude: 75.034, is_active: true },
  ];

  it('restores a persisted registered field, independent of its ID string type', () => {
    assert.equal(resolveActiveField(fields, 'mumbai', { id: 'bantwal' }).id, 'mumbai');
  });

  it('switches coordinates with the selected field and accepts Mangaluru and Bantwal locations', () => {
    assert.deepEqual(getFieldCoordinates(resolveActiveField(fields, 'mangaluru')), { lat: 12.9141, lng: 74.856 });
    assert.deepEqual(getFieldCoordinates(resolveActiveField(fields, 'bantwal')), { lat: 12.89, lng: 75.034 });
  });

  it('returns a genuine empty state when there are no registered fields', () => {
    assert.equal(resolveActiveField([], 'stale-id', null), null);
    assert.equal(getFieldCoordinates(null), null);
  });

  it('does not propagate missing or invalid coordinates', () => {
    assert.equal(getFieldCoordinates({ id: 'bad', latitude: null, longitude: 20 }), null);
    assert.equal(getFieldCoordinates({ id: 'bad', latitude: 91, longitude: 20 }), null);
  });
});
