import { calculateDistanceKm } from './marketService.js';

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

async function queryOverpass(query) {
  let lastError;
  for (const endpoint of OVERPASS_ENDPOINTS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 18000);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: `data=${encodeURIComponent(query)}`,
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`OpenStreetMap search failed (${response.status})`);
      const data = await response.json();
      return data.elements || [];
    } catch (error) {
      lastError = error;
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError || new Error('Nearby places are temporarily unavailable.');
}

function elementPosition(item) {
  return { lat: item.lat ?? item.center?.lat, lon: item.lon ?? item.center?.lon };
}

export async function findNearbyAgriculturalPlaces(latitude, longitude, radiusKm = 30, kind = 'markets') {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return [];
  const radius = Math.max(1000, Math.min(50000, radiusKm * 1000));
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
