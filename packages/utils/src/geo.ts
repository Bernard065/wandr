// Geo helpers shared between apps/api (PostGIS query prep) and apps/web (map rendering).

const EARTH_RADIUS_KM = 6371;

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** Haversine distance in km between two lat/lng points. */
export function distanceKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return EARTH_RADIUS_KM * c;
}

export interface BoundingBox {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

/** Bounding box around a centre point + radius (km) — useful as a pre-filter before PostGIS ST_DWithin. */
export function boundingBox(
  centre: { lat: number; lng: number },
  radiusKm: number
): BoundingBox {
  const latDelta = radiusKm / 110.574;
  const lngDelta =
    radiusKm / (111.32 * Math.cos(toRadians(centre.lat)) || 1);

  return {
    minLat: centre.lat - latDelta,
    maxLat: centre.lat + latDelta,
    minLng: centre.lng - lngDelta,
    maxLng: centre.lng + lngDelta,
  };
}

/** Sum total distance across an ordered list of waypoints (km). */
export function routeDistanceKm(
  points: Array<{ lat: number; lng: number }>
): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += distanceKm(points[i - 1]!, points[i]!);
  }
  return Math.round(total * 10) / 10;
}
