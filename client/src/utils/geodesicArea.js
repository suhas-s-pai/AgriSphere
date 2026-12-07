/**
 * Geodesic polygon area, perimeter, centroid, and validation utilities.
 * Uses WGS84 spherical excess formula (Earth radius R = 6,378,137 m),
 * matching standard GIS geodesic area calculations.
 */

export const EARTH_RADIUS_M = 6378137;
export const SQM_PER_ACRE = 4046.8564224;
export const SQM_PER_HECTARE = 10000;

function toRadians(deg) {
  return (deg * Math.PI) / 180;
}

function nearlyEqualPoint(a, b, eps = 1e-9) {
  return Math.abs(a[0] - b[0]) < eps && Math.abs(a[1] - b[1]) < eps;
}

/**
 * Normalize coordinates into an open ring of [lat, lng] pairs.
 * Accepts [lat, lng] arrays or { lat, lng } objects.
 */
export function normalizePolygonCoordinates(coords) {
  if (!Array.isArray(coords)) return [];

  const normalized = [];
  for (const pt of coords) {
    let lat;
    let lng;
    if (Array.isArray(pt) && pt.length >= 2) {
      lat = Number(pt[0]);
      lng = Number(pt[1]);
    } else if (pt && typeof pt === 'object') {
      lat = Number(pt.lat ?? pt.latitude);
      lng = Number(pt.lng ?? pt.lon ?? pt.longitude);
    } else {
      return [];
    }

    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      return [];
    }

    const rounded = [Number(lat.toFixed(7)), Number(lng.toFixed(7))];
    if (normalized.length === 0 || !nearlyEqualPoint(normalized[normalized.length - 1], rounded)) {
      normalized.push(rounded);
    }
  }

  // Strip duplicate closing vertex if present
  if (normalized.length > 1 && nearlyEqualPoint(normalized[0], normalized[normalized.length - 1])) {
    normalized.pop();
  }

  return normalized;
}

function orientation(p, q, r) {
  const val = (q[1] - p[1]) * (r[0] - q[0]) - (q[0] - p[0]) * (r[1] - q[1]);
  if (Math.abs(val) < 1e-12) return 0;
  return val > 0 ? 1 : 2;
}

function onSegment(p, q, r) {
  return (
    q[0] <= Math.max(p[0], r[0]) + 1e-12 &&
    q[0] >= Math.min(p[0], r[0]) - 1e-12 &&
    q[1] <= Math.max(p[1], r[1]) + 1e-12 &&
    q[1] >= Math.min(p[1], r[1]) - 1e-12
  );
}

function segmentsIntersect(p1, q1, p2, q2) {
  const o1 = orientation(p1, q1, p2);
  const o2 = orientation(p1, q1, q2);
  const o3 = orientation(p2, q2, p1);
  const o4 = orientation(p2, q2, q1);

  if (o1 !== o2 && o3 !== o4) return true;
  if (o1 === 0 && onSegment(p1, p2, q1)) return true;
  if (o2 === 0 && onSegment(p1, q2, q1)) return true;
  if (o3 === 0 && onSegment(p2, p1, q2)) return true;
  if (o4 === 0 && onSegment(p2, q1, q2)) return true;
  return false;
}

/**
 * Detect non-adjacent edge self-intersections in a polygon ring.
 */
export function hasSelfIntersection(points) {
  const n = points.length;
  if (n < 4) return false;

  for (let i = 0; i < n; i++) {
    const a1 = points[i];
    const a2 = points[(i + 1) % n];

    for (let j = i + 2; j < n; j++) {
      // Skip adjacent closing edge pair (0 and n-1)
      if (i === 0 && j === n - 1) continue;
      const b1 = points[j];
      const b2 = points[(j + 1) % n];
      if (segmentsIntersect(a1, a2, b1, b2)) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Calculate geodesic area in square meters using spherical excess on WGS84 radius.
 */
export function calculateGeodesicAreaSqM(coords) {
  const points = normalizePolygonCoordinates(coords);
  if (points.length < 3) return 0;

  let total = 0;
  const len = points.length;
  for (let i = 0; i < len; i++) {
    const [lat1, lng1] = points[i];
    const [lat2, lng2] = points[(i + 1) % len];
    const phi1 = toRadians(lat1);
    const phi2 = toRadians(lat2);
    const dLambda = toRadians(lng2 - lng1);
    total += dLambda * (2 + Math.sin(phi1) + Math.sin(phi2));
  }

  return Math.abs((total * EARTH_RADIUS_M * EARTH_RADIUS_M) / 2);
}

/**
 * Calculate Haversine distance in meters between two [lat, lng] points.
 */
export function haversineDistanceM(p1, p2) {
  const phi1 = toRadians(p1[0]);
  const phi2 = toRadians(p2[0]);
  const dPhi = toRadians(p2[0] - p1[0]);
  const dLambda = toRadians(p2[1] - p1[1]);

  const a =
    Math.sin(dPhi / 2) * Math.sin(dPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLambda / 2) * Math.sin(dLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_M * c;
}

/**
 * Calculate geodesic perimeter in meters for a closed polygon ring.
 */
export function calculateGeodesicPerimeterM(coords) {
  const points = normalizePolygonCoordinates(coords);
  if (points.length < 2) return 0;

  let perimeter = 0;
  for (let i = 0; i < points.length; i++) {
    perimeter += haversineDistanceM(points[i], points[(i + 1) % points.length]);
  }
  return perimeter;
}

/**
 * Compute polygon centroid [lat, lng].
 */
export function calculatePolygonCentroid(coords) {
  const points = normalizePolygonCoordinates(coords);
  if (points.length === 0) return null;

  let signedArea = 0;
  let cx = 0;
  let cy = 0;
  const n = points.length;

  for (let i = 0; i < n; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[(i + 1) % n];
    const cross = x0 * y1 - x1 * y0;
    signedArea += cross;
    cx += (x0 + x1) * cross;
    cy += (y0 + y1) * cross;
  }

  if (Math.abs(signedArea) < 1e-12) {
    const avgLat = points.reduce((sum, p) => sum + p[0], 0) / n;
    const avgLng = points.reduce((sum, p) => sum + p[1], 0) / n;
    return [Number(avgLat.toFixed(7)), Number(avgLng.toFixed(7))];
  }

  signedArea *= 0.5;
  return [
    Number((cx / (6 * signedArea)).toFixed(7)),
    Number((cy / (6 * signedArea)).toFixed(7)),
  ];
}

/**
 * Convert square meters to { areaSqM, areaHectares, areaAcres }.
 */
export function convertAreaFromSqM(areaSqM) {
  const safeSqM = Number.isFinite(areaSqM) && areaSqM > 0 ? areaSqM : 0;
  return {
    areaSqM: Number(safeSqM.toFixed(2)),
    areaHectares: Number((safeSqM / SQM_PER_HECTARE).toFixed(6)),
    areaAcres: Number((safeSqM / SQM_PER_ACRE).toFixed(6)),
  };
}

/**
 * Validate and measure a polygon boundary.
 */
export function measurePolygon(coords) {
  const points = normalizePolygonCoordinates(coords);
  if (points.length < 3) {
    return {
      isValid: false,
      error: 'A valid farm boundary requires at least 3 distinct points.',
      vertexCount: points.length,
      coordinates: points,
      geoJson: null,
      centroid: null,
      areaSqM: 0,
      areaHectares: 0,
      areaAcres: 0,
      perimeterM: 0,
    };
  }

  if (hasSelfIntersection(points)) {
    return {
      isValid: false,
      error: 'Boundary lines cross each other. Please adjust points so edges do not intersect.',
      vertexCount: points.length,
      coordinates: points,
      geoJson: null,
      centroid: calculatePolygonCentroid(points),
      areaSqM: 0,
      areaHectares: 0,
      areaAcres: 0,
      perimeterM: 0,
    };
  }

  const rawAreaSqM = calculateGeodesicAreaSqM(points);
  if (!Number.isFinite(rawAreaSqM) || rawAreaSqM < 1) {
    return {
      isValid: false,
      error: 'Selected points do not enclose a measurable land area.',
      vertexCount: points.length,
      coordinates: points,
      geoJson: null,
      centroid: calculatePolygonCentroid(points),
      areaSqM: 0,
      areaHectares: 0,
      areaAcres: 0,
      perimeterM: 0,
    };
  }

  const converted = convertAreaFromSqM(rawAreaSqM);
  const perimeterM = Number(calculateGeodesicPerimeterM(points).toFixed(2));
  const centroid = calculatePolygonCentroid(points);
  const closedRingLngLat = [
    ...points.map(([lat, lng]) => [lng, lat]),
    [points[0][1], points[0][0]],
  ];

  return {
    isValid: true,
    error: null,
    vertexCount: points.length,
    coordinates: points,
    geoJson: {
      type: 'Polygon',
      coordinates: [closedRingLngLat],
    },
    centroid,
    ...converted,
    perimeterM,
  };
}
