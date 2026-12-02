export interface LatLng {
  lat: number;
  lng: number;
}

const EARTH_RADIUS_MI = 3958.8;
/** Straight-line miles to rough road miles. */
export const ROAD_FACTOR = 1.25;

/** Straight-line (great-circle) miles between two points. */
export function haversineMiles(from: LatLng, to: LatLng): number {
  const toRad = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = toRad(to.lat - from.lat);
  const dLng = toRad(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.lat)) * Math.cos(toRad(to.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_MI * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** Sorts nearest first, with unknown distances last. */
export function byDistance<T>(miles: (item: T) => number | null) {
  return (first: T, second: T) => {
    const a = miles(first);
    const b = miles(second);
    if (a === null) return b === null ? 0 : 1;
    if (b === null) return -1;
    return a - b;
  };
}
