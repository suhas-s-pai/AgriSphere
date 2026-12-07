import { calculateDistanceKm } from './marketService.js';

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];
const CACHE_TTL_MS = 60_000;
const queryCache = new Map();
const inFlight = new Map();
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function queryOverpass(query) {
  const cached = queryCache.get(query);
  if (cached && Date.now() - cached.time < CACHE_TTL_MS) return cached.elements;
  if (inFlight.has(query)) return inFlight.get(query);
  const request = (async () => {
  let lastError;
  for (const endpoint of OVERPASS_ENDPOINTS) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10_000);
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
          body: `data=${encodeURIComponent(query)}`,
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`OpenStreetMap search failed (${response.status})`);
        const data = await response.json();
        if (!data || !Array.isArray(data.elements)) throw new Error('OpenStreetMap returned an invalid response.');
        queryCache.set(query, { time: Date.now(), elements: data.elements });
        return data.elements;
      } catch (error) {
        lastError = error;
        if (attempt === 0) await sleep(350);
      } finally {
        clearTimeout(timer);
      }
    }
  }
  throw lastError || new Error('Nearby places are temporarily unavailable.');
  })();
  inFlight.set(query, request);
  try { return await request; } finally { inFlight.delete(query); }
}

function elementPosition(item) {
  return { lat: item.lat ?? item.center?.lat, lon: item.lon ?? item.center?.lon };
}

export async function findNearbyAgriculturalPlaces(latitude, longitude, radiusKm = 30, kind = 'markets') {
  const isNumericInput = (value) =>
    (typeof value === 'number' || (typeof value === 'string' && value.trim() !== '')) &&
    Number.isFinite(Number(value));
  if (!isNumericInput(latitude) || !isNumericInput(longitude) || !isNumericInput(radiusKm)) return [];

  latitude = Number(latitude);
  longitude = Number(longitude);
  radiusKm = Number(radiusKm);
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180 || radiusKm <= 0) return [];
  radiusKm = Math.min(500, radiusKm);
  const radius = radiusKm * 1000;
  const selector = kind === 'equipment'
    ? `nwr(around:${radius},${latitude},${longitude})[shop~"^(agrarian|farm|agricultural|garden_centre|garden|hardware|doityourself|seeds|chemical)$"];nwr(around:${radius},${latitude},${longitude})[craft~"^(agricultural_engines|machinery)$"];nwr(around:${radius},${latitude},${longitude})[office~"^(agricultural|company)$"];nwr(around:${radius},${latitude},${longitude})[amenity~"^(marketplace|vehicle_rental)$"];nwr(around:${radius},${latitude},${longitude})[industrial~"^(agricultural|machinery)$"];`
    : `nwr(around:${radius},${latitude},${longitude})[amenity=marketplace];nwr(around:${radius},${latitude},${longitude})[landuse=marketplace];nwr(around:${radius},${latitude},${longitude})[shop~"^(wholesale|farm|agrarian)$"];`;
  const elements = await queryOverpass(`[out:json][timeout:20];(${selector});out center tags;`);
  const mapped = elements.map((item) => {
    const pos = elementPosition(item);
    if (!Number.isFinite(pos.lat) || !Number.isFinite(pos.lon)) return null;
    const tags = item.tags || {};
    const name = tags.name || (kind === 'equipment' ? 'Agricultural supplier (name unavailable)' : 'Market place (name unavailable)');
    const distance = calculateDistanceKm(latitude, longitude, pos.lat, pos.lon);
    const address = [tags['addr:street'], tags['addr:suburb'], tags['addr:city'] || tags['addr:town'], tags['addr:postcode']].filter(Boolean).join(', ') || 'Address not listed on OpenStreetMap';
    return {
      id: `osm-${item.type}-${item.id}`,
      name,
      title: name,
      type: kind === 'equipment' ? (tags.shop || tags.craft || 'Agricultural equipment provider') : 'Nearby market place',
      category: kind === 'equipment' ? 'dealers' : 'market',
      color: '#15803D',
      pricingType: 'Contact provider',
      rate: 'Ask provider for rates',
      dealership: 'Details not listed',
      position: [pos.lat, pos.lon],
      distance,
      distanceKm: distance,
      address,
      contact: tags.phone || tags['contact:phone'] || '',
      phone: tags.phone || tags['contact:phone'] || '',
      website: tags.website || tags['contact:website'] || '',
      availableEquipment: [],
      majorCommodities: [],
      hours: tags.opening_hours || 'Hours not listed',
      description: tags.description || 'Place discovered from OpenStreetMap. Confirm services and availability before travelling.',
      source: 'OpenStreetMap',
      osmUrl: `https://www.openstreetmap.org/${item.type}/${item.id}`,
    };
  }).filter((p) => p && p.distance != null && p.distance <= radiusKm);

  return mapped.sort((a, b) => a.distance - b.distance);
}
