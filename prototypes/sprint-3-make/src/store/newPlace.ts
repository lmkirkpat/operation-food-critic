import data from "../data/loadPlaces";
import { ROAD_FACTOR, haversineMiles } from "./geo";
import { normalizeForMatch, type LookupResult } from "./linkMatch";
import type { Place } from "./types";

/** A looked-up place, or the name typed in when the lookup didn't find it. */
export type Picked = { kind: "lookup"; result: LookupResult } | { kind: "name-only" };

export function slug(value: string) {
  return normalizeForMatch(value).replace(/ /g, "-").slice(0, 40) || "spot";
}

/** Demo has no device position, so a new place's mi is measured from data.origin, like the seed's. */
export function demoMiles(lat: number, lng: number): number | null {
  const { lat: originLat, lng: originLng } = data.origin;
  if (originLat === null || originLng === null) return null;
  const miles = haversineMiles({ lat: originLat, lng: originLng }, { lat, lng }) * ROAD_FACTOR;
  return Math.round(miles * 10) / 10;
}

/** A new place from a lookup pick (address, city, position, cuisine) or from just a name. */
export function newPlace(
  name: string,
  picked: Picked,
  extras: { src: string[]; from: string; note?: string; moods: string[]; lists?: string[] },
): Place {
  const base = {
    id: `${slug(name)}-${Date.now().toString(36)}`,
    name,
    groups: [],
    src: extras.src,
    from: extras.from,
    lists: extras.lists ?? [],
    note: extras.note,
    google: null,
    moods: extras.moods,
    hours: null,
  };
  if (picked.kind === "name-only") {
    return {
      ...base,
      cuisine: "My own spot",
      city: "Somewhere",
      address: "",
      lat: null,
      lng: null,
      mi: null,
    };
  }
  const { result } = picked;
  return {
    ...base,
    cuisine: result.cuisine,
    city: result.city,
    address: result.address,
    lat: result.lat,
    lng: result.lng,
    glat: result.lat,
    glng: result.lng,
    mi: demoMiles(result.lat, result.lng),
  };
}
