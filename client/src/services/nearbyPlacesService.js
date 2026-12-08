import { calculateDistanceKm } from './marketService.js';

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

const CACHE_TTL_MS = 10 * 60 * 1000;
const nearbyCache = new Map();
const inFlightRequests = new Map();

function readSessionCache(key) {
  try {
    const raw = sessionStorage.getItem(`agrisphere_nearby_${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Date.now() - parsed.ts < CACHE_TTL_MS && Array.isArray(parsed.items)) {
      return parsed.items;
    }
  } catch {
    // ignore storage failures
  }
  return null;
}

function writeSessionCache(key, items) {
  try {
    sessionStorage.setItem(
      `agrisphere_nearby_${key}`,
      JSON.stringify({ ts: Date.now(), items })
    );
  } catch {
    // ignore quota/storage errors
  }
}

async function queryOverpass(query, timeoutMs = 9000) {
  const controllers = OVERPASS_ENDPOINTS.map(() => new AbortController());
  const timers = controllers.map((c) => setTimeout(() => c.abort(), timeoutMs));

  try {
    const winner = await Promise.any(
      OVERPASS_ENDPOINTS.map(async (endpoint, idx) => {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
            Accept: 'application/json',
          },
          body: `data=${encodeURIComponent(query)}`,
          signal: controllers[idx].signal,
        });
        if (!response.ok) {
          throw new Error(`OpenStreetMap search failed (${response.status})`);
        }
        const data = await response.json();
        return data.elements || [];
      })
    );
    // Abort slower in-flight mirrors once fastest mirror responds
    controllers.forEach((c) => c.abort());
    return winner;
  } catch (err) {
    const firstErr = err?.errors?.[0] || err;
    throw firstErr || new Error('Nearby places are temporarily unavailable.');
  } finally {
    timers.forEach((t) => clearTimeout(t));
  }
}

async function fallbackNominatimSearch(lat, lng, radiusKm, kind) {
  const dLat = radiusKm / 111.32;
  const dLng = radiusKm / (111.32 * Math.max(0.2, Math.cos((lat * Math.PI) / 180)));
  const viewbox = `${(lng - dLng).toFixed(4)},${(lat + dLat).toFixed(4)},${(lng + dLng).toFixed(4)},${(lat - dLat).toFixed(4)}`;

  const terms =
    kind === 'equipment'
      ? ['agriculture', 'hardware', 'nursery', 'tractor', 'seeds', 'fertilizer']
      : ['apmc', 'market', 'agriculture', 'warehouse'];

  const settled = await Promise.allSettled(
    terms.map(async (term) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      try {
        const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(term)}&format=json&addressdetails=1&bounded=1&viewbox=${viewbox}&limit=10`;
        const res = await fetch(url, {
          signal: controller.signal,
          headers: { 'Accept-Language': 'en' },
        });
        if (!res.ok) throw new Error(`Nominatim ${res.status}`);
        const data = await res.json();
        return Array.isArray(data) ? data : [];
      } finally {
        clearTimeout(timer);
      }
    })
  );

  const elements = [];
  let anySucceeded = false;
  for (const s of settled) {
    if (s.status !== 'fulfilled') continue;
    anySucceeded = true;
    for (const item of s.value) {
      const pLat = parseFloat(item.lat);
      const pLon = parseFloat(item.lon);
      if (!Number.isFinite(pLat) || !Number.isFinite(pLon)) continue;
      elements.push({
        type: item.osm_type || 'node',
        id: item.osm_id || `${pLat}_${pLon}`,
        lat: pLat,
        lon: pLon,
        tags: {
          name: item.name || item.display_name?.split(',')[0]?.trim(),
          shop: item.type || item.class,
          'addr:city': item.address?.city || item.address?.town || item.address?.village,
          'addr:street': item.address?.road,
          'addr:postcode': item.address?.postcode,
        },
      });
    }
  }
  return { elements, ok: anySucceeded };
}

function elementPosition(item) {
  return { lat: item.lat ?? item.center?.lat, lon: item.lon ?? item.center?.lon };
}

function classifyOsmElement(tags = {}, kind = 'markets') {
  if (kind === 'equipment') {
    const shop = String(tags.shop || '').toLowerCase();
    const craft = String(tags.craft || '').toLowerCase();
    const amenity = String(tags.amenity || '').toLowerCase();
    const landuse = String(tags.landuse || '').toLowerCase();
    const nameLower = String(tags.name || '').toLowerCase();

    if (craft === 'agricultural_engines' || nameLower.includes('tractor') || nameLower.includes('harvester')) {
      return {
        category: 'tractors',
        type: 'Tractors & Machinery',
        color: '#15803D',
        defaultName: 'Agricultural machinery provider (name unavailable)',
        equipmentTags: ['Tractors & Implements', 'Farm Machinery'],
      };
    }
    if (amenity === 'vehicle_rental' || nameLower.includes('rent') || nameLower.includes('hire')) {
      return {
        category: 'rental',
        type: 'Equipment Rental',
        color: '#7C3AED',
        defaultName: 'Equipment rental hub (name unavailable)',
        equipmentTags: ['Custom Hiring', 'Machinery Rental'],
      };
    }
    if (craft === 'machinery' || shop === 'car_repair' || nameLower.includes('repair') || nameLower.includes('service') || nameLower.includes('workshop')) {
      return {
        category: 'repair',
        type: 'Repair & Service',
        color: '#D97706',
        defaultName: 'Machinery repair workshop (name unavailable)',
        equipmentTags: ['Machinery Repair', 'Spare Parts'],
      };
    }
    if (nameLower.includes('pump') || nameLower.includes('sprayer') || nameLower.includes('drip') || nameLower.includes('irrigation')) {
      return {
        category: 'sprayers',
        type: 'Sprayers & Irrigation',
        color: '#2563EB',
        defaultName: 'Irrigation & pump supplier (name unavailable)',
        equipmentTags: ['Pumps & Irrigation', 'Sprayers'],
      };
    }
    if (shop === 'hardware' || shop === 'doityourself' || shop === 'trade') {
      return {
        category: 'tools',
        type: 'Hardware & Farm Tools',
        color: '#059669',
        defaultName: 'Hardware & farm tools shop (name unavailable)',
        equipmentTags: ['Hand Tools', 'Farm Hardware'],
      };
    }
    if (landuse === 'plant_nursery' || shop === 'garden_centre' || shop === 'plant_nursery') {
      return {
        category: 'dealers',
        type: 'Nursery & Agri Supplies',
        color: '#15803D',
        defaultName: 'Plant nursery & garden centre (name unavailable)',
        equipmentTags: ['Saplings & Nursery', 'Garden Supplies'],
      };
    }
    return {
      category: 'dealers',
      type: tags.shop || tags.craft || 'Agricultural Supply Store',
      color: '#DC2626',
      defaultName: 'Agricultural supplier (name unavailable)',
      equipmentTags: ['Seeds & Fertilizers', 'Agri Inputs'],
    };
  }

  if (kind === 'all') {
    if (tags.building === 'warehouse' || tags.industrial === 'warehouse' || tags.amenity === 'cold_storage' || tags.landuse === 'industrial') {
      return {
        category: 'storage',
        type: 'Warehouse / Storage',
        color: '#2563EB',
        defaultName: 'Agricultural storage facility (name unavailable)',
        equipmentTags: [],
      };
    }
    if (tags.amenity === 'research_institute' || tags.amenity === 'laboratory' || tags.office === 'research') {
      return {
        category: 'soillab',
        type: 'Agri Research / Lab',
        color: '#059669',
        defaultName: 'Agricultural lab / research center (name unavailable)',
        equipmentTags: [],
      };
    }
    if (tags.office === 'government' || tags.office === 'agricultural') {
      return {
        category: 'kvk',
        type: 'Extension / Agri Office',
        color: '#7C3AED',
        defaultName: 'Agricultural extension office (name unavailable)',
        equipmentTags: [],
      };
    }
    if (tags.shop && /^(seeds|fertilizer|garden_centre|agricultural|agrarian|plant_nursery)$/.test(tags.shop)) {
      return {
        category: 'inputs',
        type: 'Seeds & Agri Inputs',
        color: '#D97706',
        defaultName: 'Agricultural input shop (name unavailable)',
        equipmentTags: [],
      };
    }
  }

  return {
    category: 'market',
    type: 'Nearby market place',
    color: '#15803D',
    defaultName: 'Market place (name unavailable)',
    equipmentTags: [],
  };
}

export async function findNearbyAgriculturalPlaces(latitude, longitude, radiusKm = 30, kind = 'markets') {
  const lat = Number(latitude);
  const lng = Number(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return [];

  const clampedRadiusKm = Math.max(1, Math.min(50, Number(radiusKm) || 30));
  const cacheKey = `${kind}:${lat.toFixed(2)}:${lng.toFixed(2)}:${clampedRadiusKm}`;

  const memCached = nearbyCache.get(cacheKey);
  if (memCached && Date.now() - memCached.ts < CACHE_TTL_MS) {
    return memCached.items;
  }

  const sessionCached = readSessionCache(cacheKey);
  if (sessionCached) {
    nearbyCache.set(cacheKey, { ts: Date.now(), items: sessionCached });
    return sessionCached;
  }

  if (inFlightRequests.has(cacheKey)) {
    return inFlightRequests.get(cacheKey);
  }

  const runPromise = (async () => {
    const radius = clampedRadiusKm * 1000;
    let selector;
    if (kind === 'equipment') {
      selector = `nw(around:${radius},${lat},${lng})[shop~"^(agrarian|farm|agricultural|garden_centre|hardware|doityourself|seeds|fertilizer|trade|plant_nursery)$"];nw(around:${radius},${lat},${lng})[craft~"^(agricultural_engines|machinery)$"];nw(around:${radius},${lat},${lng})[office=agricultural];nw(around:${radius},${lat},${lng})[landuse=plant_nursery];nw(around:${radius},${lat},${lng})[amenity~"^(marketplace|vehicle_rental)$"];`;
    } else if (kind === 'all') {
      selector = `nw(around:${radius},${lat},${lng})[amenity=marketplace];nw(around:${radius},${lat},${lng})[landuse=marketplace];nw(around:${radius},${lat},${lng})[shop~"^(wholesale|farm|agrarian|agricultural|seeds|fertilizer|garden_centre|plant_nursery)$"];nw(around:${radius},${lat},${lng})[office~"^(agricultural|research)$"];nw(around:${radius},${lat},${lng})[amenity~"^(research_institute|laboratory)$"];nw(around:${radius},${lat},${lng})[building=warehouse];`;
    } else {
      selector = `nw(around:${radius},${lat},${lng})[amenity=marketplace];nw(around:${radius},${lat},${lng})[landuse=marketplace];nw(around:${radius},${lat},${lng})[shop~"^(wholesale|farm|agrarian)$"];`;
    }

    let elements = [];
    let overpassFailed = false;
    const [overpassRes, nomRes] = await Promise.allSettled([
      queryOverpass(`[out:json][timeout:8];(${selector});out center tags 100;`, 7500),
      fallbackNominatimSearch(lat, lng, clampedRadiusKm, kind),
    ]);

    if (overpassRes.status === 'fulfilled' && Array.isArray(overpassRes.value)) {
      elements = [...overpassRes.value];
    } else {
      overpassFailed = true;
    }

    const nomOk = nomRes.status === 'fulfilled' && nomRes.value?.ok;
    if (nomOk && Array.isArray(nomRes.value.elements) && nomRes.value.elements.length > 0) {
      elements = [...elements, ...nomRes.value.elements];
    }

    if (overpassFailed && !nomOk && elements.length === 0) {
      throw new Error('Nearby OpenStreetMap services are temporarily unavailable.');
    }

    const mapped = elements
      .map((item) => {
        const pos = elementPosition(item);
        if (!Number.isFinite(pos.lat) || !Number.isFinite(pos.lon)) return null;
        const tags = item.tags || {};
        const meta = classifyOsmElement(tags, kind);
        const name = tags.name || meta.defaultName;
        const distance = calculateDistanceKm(lat, lng, pos.lat, pos.lon);
        const address =
          [tags['addr:street'], tags['addr:suburb'], tags['addr:city'] || tags['addr:town'], tags['addr:postcode']]
            .filter(Boolean)
            .join(', ') || 'Address not listed on OpenStreetMap';
        return {
          id: `osm-${item.type}-${item.id}`,
          name,
          title: name,
          type: meta.type,
          category: meta.category,
          color: meta.color,
          pricingType: 'Contact provider',
          rate: 'Ask provider for rates',
          dealership: 'OpenStreetMap listing',
          position: [pos.lat, pos.lon],
          distance,
          distanceKm: distance,
          address,
          contact: tags.phone || tags['contact:phone'] || '',
          phone: tags.phone || tags['contact:phone'] || '',
          website: tags.website || tags['contact:website'] || '',
          availableEquipment: meta.equipmentTags,
          majorCommodities: [],
          hours: tags.opening_hours || 'Hours not listed',
          description:
            tags.description ||
            'Place discovered from OpenStreetMap. Confirm services and availability before travelling.',
          source: 'OpenStreetMap',
          osmUrl: `https://www.openstreetmap.org/${item.type}/${item.id}`,
        };
      })
      .filter((p) => p && p.distance != null && p.distance <= clampedRadiusKm);

    const unique = mapped.filter(
      (item, index, all) =>
        all.findIndex(
          (x) =>
            x.id === item.id ||
            ((x.title || '').toLowerCase() === (item.title || '').toLowerCase() &&
              Math.abs((x.distance ?? 0) - (item.distance ?? 0)) < 0.2)
        ) === index
    );

    const sorted = unique.sort((a, b) => a.distance - b.distance);
    nearbyCache.set(cacheKey, { ts: Date.now(), items: sorted });
    writeSessionCache(cacheKey, sorted);
    return sorted;
  })();

  inFlightRequests.set(cacheKey, runPromise);
  try {
    return await runPromise;
  } finally {
    inFlightRequests.delete(cacheKey);
  }
}
