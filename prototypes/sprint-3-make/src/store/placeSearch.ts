import { haversineMiles, type LatLng } from "./geo";
import { normalizeForMatch, throttleNominatim, type LookupResult } from "./linkMatch";

/**
 * R5: search as you type, restaurants only, nearest first.
 *
 * Typing goes to Photon (OpenStreetMap data, built for typeahead; Nominatim's
 * policy forbids search-as-you-type). When the text names a town, county or
 * state, one throttled Nominatim call adds "restaurants in <it>".
 */

/** OpenStreetMap's food places: amenity = one of these. Nothing else shows. */
export const FOOD_AMENITIES = [
  "restaurant",
  "fast_food",
  "cafe",
  "bar",
  "pub",
  "ice_cream",
  "food_court",
] as const;

const FOOD_SET = new Set<string>(FOOD_AMENITIES);

/** How many Photon candidates to fetch before our own filters cut them down. */
const PHOTON_LIMIT = 20;
const TOWN_LIMIT = 40;
/**
 * A name-only match farther than this from `here` is noise (a "Walmart" food
 * court in Alabama). Typing a town or state that the result is in lifts the cap.
 */
const NAME_MATCH_MAX_MILES = 100;

export function isFoodPlace(key: string | undefined, value: string | undefined): boolean {
  return key === "amenity" && value !== undefined && FOOD_SET.has(value);
}

const STATES: Record<string, string> = {
  alabama: "AL",
  alaska: "AK",
  arizona: "AZ",
  arkansas: "AR",
  california: "CA",
  colorado: "CO",
  connecticut: "CT",
  delaware: "DE",
  "district of columbia": "DC",
  florida: "FL",
  georgia: "GA",
  hawaii: "HI",
  idaho: "ID",
  illinois: "IL",
  indiana: "IN",
  iowa: "IA",
  kansas: "KS",
  kentucky: "KY",
  louisiana: "LA",
  maine: "ME",
  maryland: "MD",
  massachusetts: "MA",
  michigan: "MI",
  minnesota: "MN",
  mississippi: "MS",
  missouri: "MO",
  montana: "MT",
  nebraska: "NE",
  nevada: "NV",
  "new hampshire": "NH",
  "new jersey": "NJ",
  "new mexico": "NM",
  "new york": "NY",
  "north carolina": "NC",
  "north dakota": "ND",
  ohio: "OH",
  oklahoma: "OK",
  oregon: "OR",
  pennsylvania: "PA",
  "rhode island": "RI",
  "south carolina": "SC",
  "south dakota": "SD",
  tennessee: "TN",
  texas: "TX",
  utah: "UT",
  vermont: "VT",
  virginia: "VA",
  washington: "WA",
  "west virginia": "WV",
  wisconsin: "WI",
  wyoming: "WY",
};
const STATE_CODES = new Set(Object.values(STATES).map((code) => code.toLowerCase()));

/** "Utah" or "UT" as "UT"; anything else unchanged. */
function stateCode(state: string | undefined): string {
  if (!state) return "";
  const normalized = normalizeForMatch(state);
  if (STATE_CODES.has(normalized)) return normalized.toUpperCase();
  return STATES[normalized] ?? state;
}

/**
 * The typed text, normalized, with a trailing state ("provo ut", "provo, utah")
 * taken off, unless the state is all there is.
 */
export function withoutTrailingState(text: string): string {
  const words = normalizeForMatch(text).split(" ").filter(Boolean);
  for (const size of [2, 1]) {
    if (words.length <= size) continue;
    const tail = words.slice(-size).join(" ");
    if (STATES[tail] || (size === 1 && STATE_CODES.has(tail))) {
      return words.slice(0, -size).join(" ");
    }
  }
  return words.join(" ");
}

function titleCase(value: string) {
  return value.replace(/_/g, " ").replace(/\b\p{L}/gu, (letter) => letter.toLocaleUpperCase());
}

function formatAddress(
  houseNumber: string | undefined,
  road: string | undefined,
  city: string | undefined,
  state: string,
  postcode: string | undefined,
) {
  const street = [houseNumber, road].filter(Boolean).join(" ");
  const cityLine = city ? [city, state].filter(Boolean).join(", ") : null;
  const address = [street, cityLine, postcode]
    .filter(Boolean)
    .join(", ")
    .replace(/, (\d{5})$/, " $1");
  return { street, cityLine, address };
}

// ---------- Photon ----------

interface PhotonProperties {
  osm_type?: string;
  osm_id?: number;
  osm_key?: string;
  osm_value?: string;
  /** Photon's layer: house, street, city, county, state... */
  type?: string;
  name?: string;
  housenumber?: string;
  street?: string;
  city?: string;
  town?: string;
  village?: string;
  district?: string;
  county?: string;
  state?: string;
  postcode?: string;
  countrycode?: string;
}

interface PhotonFeature {
  properties: PhotonProperties;
  geometry: { type: string; coordinates: [number, number] };
}

/** A Photon result, plus the words a typed query can match it by. */
interface Candidate {
  result: LookupResult;
  nameWords: string[];
  /** Street words: a typed word may match them, but they don't say where. */
  streetWords: string[];
  /** Town, county and state words: typing one whole says "there", lifting the distance cap. */
  townWords: string[];
}

function fromPhoton(feature: PhotonFeature): Candidate | null {
  const p = feature.properties;
  if (!p.name || !isFoodPlace(p.osm_key, p.osm_value)) return null;
  const [lng, lat] = feature.geometry.coordinates;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const city = p.city ?? p.town ?? p.village ?? p.district;
  const state = p.countrycode === "US" ? stateCode(p.state) : (p.state ?? "");
  const { street, cityLine, address } = formatAddress(
    p.housenumber,
    p.street,
    city,
    state,
    p.postcode,
  );
  return {
    result: {
      key: `osm:${(p.osm_type ?? "?").charAt(0).toUpperCase()}${p.osm_id ?? `${lat},${lng}`}`,
      name: p.name,
      street,
      city: cityLine,
      address: address || p.name,
      cuisine: titleCase(p.osm_value ?? "restaurant"),
      lat,
      lng,
    },
    nameWords: normalizeForMatch(p.name).split(" ").filter(Boolean),
    streetWords: normalizeForMatch(p.street ?? "")
      .split(" ")
      .filter(Boolean),
    townWords: normalizeForMatch([city, p.county, p.state, state].filter(Boolean).join(" "))
      .split(" ")
      .filter(Boolean),
  };
}

// ---------- Nominatim (towns only) ----------

interface NominatimPlace {
  osm_type?: string;
  osm_id?: number;
  place_id: number;
  name?: string;
  display_name: string;
  lat: string;
  lon: string;
  category?: string;
  type?: string;
  address?: {
    house_number?: string;
    road?: string;
    city?: string;
    town?: string;
    village?: string;
    hamlet?: string;
    suburb?: string;
    postcode?: string;
    "ISO3166-2-lvl4"?: string;
  };
}

function fromNominatim(place: NominatimPlace): LookupResult | null {
  if (!isFoodPlace(place.category, place.type)) return null;
  const lat = Number(place.lat);
  const lng = Number(place.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const a = place.address ?? {};
  const city = a.city ?? a.town ?? a.village ?? a.hamlet ?? a.suburb;
  const state = a["ISO3166-2-lvl4"]?.replace(/^US-/, "") ?? "";
  const { street, cityLine, address } = formatAddress(
    a.house_number,
    a.road,
    city,
    state,
    a.postcode,
  );
  const name = place.name || place.display_name.split(",")[0];
  return {
    key: place.osm_id
      ? `osm:${(place.osm_type ?? "?").charAt(0).toUpperCase()}${place.osm_id}`
      : `nominatim:${place.place_id}`,
    name,
    street,
    city: cityLine,
    address: address || place.display_name,
    cuisine: titleCase(place.type ?? "restaurant"),
    lat,
    lng,
  };
}

// ---------- fetching ----------

/** Answers already fetched, by URL, so going back a letter doesn't ask again. */
const cache = new Map<string, unknown>();
const CACHE_SIZE = 60;

async function getJson<T>(url: string, signal: AbortSignal, nominatim = false): Promise<T> {
  if (cache.has(url)) return cache.get(url) as T;
  if (nominatim) {
    await throttleNominatim();
    if (signal.aborted) throw new DOMException("Aborted", "AbortError");
  }
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`Search failed: ${response.status}`);
  const json = (await response.json()) as T;
  cache.set(url, json);
  if (cache.size > CACHE_SIZE) cache.delete(cache.keys().next().value as string);
  return json;
}

function photonUrl(text: string, here: LatLng | null, extra: Array<[string, string]>) {
  const params = new URLSearchParams({ q: text });
  if (here) {
    params.set("lat", here.lat.toFixed(4));
    params.set("lon", here.lng.toFixed(4));
  }
  extra.forEach(([key, value]) => params.append(key, value));
  return `https://photon.komoot.io/api/?${params}`;
}

export interface PlaceSearch {
  /** The text these results are for. */
  text: string;
  /** Restaurants whose name (or name plus town) matches, nearest first. */
  named: LookupResult[];
  /** When the text names a town, county or state: its restaurants, nearest first. */
  town: { label: string; results: LookupResult[] } | null;
}

/**
 * Every typed word starts a word of the name, street or town. Within 100 miles
 * of `here` that's enough; farther away, one typed word must be the result's
 * whole town, county or state ("lotus of siam las vegas").
 */
function relevant(candidate: Candidate, words: string[], here: LatLng | null): boolean {
  let namedTown = false;
  for (const word of words) {
    if (candidate.townWords.includes(word)) namedTown = true;
    const matches = [candidate.nameWords, candidate.streetWords, candidate.townWords].some((list) =>
      list.some((candidateWord) => candidateWord.startsWith(word)),
    );
    if (!matches) return false;
  }
  if (namedTown || !here) return true;
  return haversineMiles(here, candidate.result) <= NAME_MATCH_MAX_MILES;
}

function nearestFirst(results: LookupResult[], here: LatLng | null): LookupResult[] {
  if (!here) return results;
  return results
    .map((result) => ({ result, miles: haversineMiles(here, result) }))
    .sort((a, b) => a.miles - b.miles)
    .map(({ result }) => result);
}

async function searchNamed(
  text: string,
  here: LatLng | null,
  signal: AbortSignal,
): Promise<LookupResult[]> {
  const url = photonUrl(text, here, [
    ["limit", String(PHOTON_LIMIT)],
    ...FOOD_AMENITIES.map((value): [string, string] => ["osm_tag", `amenity:${value}`]),
  ]);
  let json: { features?: PhotonFeature[] };
  try {
    json = await getJson<{ features?: PhotonFeature[] }>(url, signal);
  } catch (error) {
    if (signal.aborted) throw error;
    // Photon down (it refused every connection on 2026-12-10): fall back to
    // one throttled Nominatim search. Whole words only, but nothing breaks.
    return searchNamedNominatim(text, here, signal);
  }
  const words = normalizeForMatch(text).split(" ").filter(Boolean);
  const seen = new Set<string>();
  const found: LookupResult[] = [];
  for (const feature of json.features ?? []) {
    const candidate = fromPhoton(feature);
    if (!candidate || seen.has(candidate.result.key)) continue;
    if (!relevant(candidate, words, here)) continue;
    seen.add(candidate.result.key);
    found.push(candidate.result);
  }
  return nearestFirst(found, here);
}

/** Backup for searchNamed when Photon can't be reached: Nominatim, food places only. */
async function searchNamedNominatim(
  text: string,
  here: LatLng | null,
  signal: AbortSignal,
): Promise<LookupResult[]> {
  // Near `here` first (about 35 miles); only if nothing's there, anywhere.
  if (here) {
    const near = await nominatimFood(text, here, true, signal);
    if (near.length > 0) return near;
  }
  return nominatimFood(text, here, false, signal);
}

async function nominatimFood(
  text: string,
  here: LatLng | null,
  bounded: boolean,
  signal: AbortSignal,
): Promise<LookupResult[]> {
  const params = new URLSearchParams({
    format: "jsonv2",
    limit: String(TOWN_LIMIT),
    addressdetails: "1",
    countrycodes: "us",
    q: text,
  });
  if (here) {
    const box = [here.lng - 0.5, here.lat + 0.5, here.lng + 0.5, here.lat - 0.5];
    params.set("viewbox", box.map((n) => n.toFixed(4)).join(","));
    params.set("bounded", bounded ? "1" : "0");
  }
  const places = await getJson<NominatimPlace[]>(
    `https://nominatim.openstreetmap.org/search?${params}`,
    signal,
    true,
  );
  const seen = new Set<string>();
  const found = places
    .map(fromNominatim)
    .filter((result): result is LookupResult => {
      if (!result || seen.has(result.key)) return false;
      seen.add(result.key);
      return true;
    });
  return nearestFirst(found, here);
}

async function searchTown(
  text: string,
  here: LatLng | null,
  signal: AbortSignal,
): Promise<PlaceSearch["town"]> {
  const url = photonUrl(text, here, [
    ["limit", "1"],
    ["layer", "city"],
    ["layer", "county"],
    ["layer", "state"],
  ]);
  let json: { features?: PhotonFeature[] };
  try {
    json = await getJson<{ features?: PhotonFeature[] }>(url, signal);
  } catch (error) {
    if (signal.aborted) throw error;
    return null; // Photon down: no town results, name search still answers.
  }
  const top = json.features?.[0]?.properties;
  if (!top?.name) return null;
  const typed = withoutTrailingState(text);
  if (!typed || normalizeForMatch(top.name) !== typed) return null;

  const where = [top.name, top.state && top.state !== top.name ? top.state : null]
    .filter(Boolean)
    .join(", ");
  const params = new URLSearchParams({
    format: "jsonv2",
    limit: String(TOWN_LIMIT),
    addressdetails: "1",
    q: `restaurants in ${where}`,
  });
  if (top.countrycode) params.set("countrycodes", top.countrycode.toLowerCase());
  const places = await getJson<NominatimPlace[]>(
    `https://nominatim.openstreetmap.org/search?${params}`,
    signal,
    true,
  );
  const found = places
    .map((place) => ({ place, result: fromNominatim(place) }))
    .filter((entry): entry is { place: NominatimPlace; result: LookupResult } => !!entry.result);
  // "restaurants in American Fork" also brings back Pleasant Grove. For a
  // town, keep the ones in it, unless that leaves none.
  const name = normalizeForMatch(top.name);
  const inTown =
    top.type === "city"
      ? found.filter(({ place }) => {
          const a = place.address ?? {};
          const town = a.city ?? a.town ?? a.village ?? a.hamlet;
          return town !== undefined && normalizeForMatch(town) === name;
        })
      : found;
  const results = (inTown.length > 0 ? inTown : found).map((entry) => entry.result);
  return { label: top.name, results: nearestFirst(results, here) };
}

/**
 * Restaurants for the typed text: name matches first, then a town's restaurants
 * (without the ones already listed). One failed lookup still leaves the other's
 * answers; it throws when both fail, or when the town lookup failed and nothing
 * matched by name (so the caller says "can't reach", not "nothing there").
 */
export async function searchPlaces(
  text: string,
  here: LatLng | null,
  signal: AbortSignal,
): Promise<PlaceSearch> {
  const [named, town] = await Promise.allSettled([
    searchNamed(text, here, signal),
    searchTown(text, here, signal),
  ]);
  if (signal.aborted) throw new DOMException("Aborted", "AbortError");
  if (named.status === "rejected" && town.status === "rejected") throw named.reason;
  const namedResults = named.status === "fulfilled" ? named.value : [];
  // Nothing by name and the town lookup failed: say we couldn't reach the
  // map, not that "provo" has no restaurants.
  if (namedResults.length === 0 && town.status === "rejected") throw town.reason;
  const namedKeys = new Set(namedResults.map((result) => result.key));
  const townValue = town.status === "fulfilled" ? town.value : null;
  return {
    text,
    named: namedResults,
    town: townValue
      ? {
          label: townValue.label,
          results: townValue.results.filter((result) => !namedKeys.has(result.key)),
        }
      : null,
  };
}

/** All of a search's results in the order they show: name matches, then the town's. */
export function allResults(search: PlaceSearch): LookupResult[] {
  return [...search.named, ...(search.town?.results ?? [])];
}
