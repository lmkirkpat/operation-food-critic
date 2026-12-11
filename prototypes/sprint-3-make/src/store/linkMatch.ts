import type { Place } from "./types";

/** Lowercase, no accents, apostrophes removed, other punctuation as spaces. */
export function normalizeForMatch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase()
    .replace(/['’‘`]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

const TRAILING_WORDS = new Set([
  "market",
  "deli",
  "restaurant",
  "cafe",
  "kitchen",
  "bar",
  "grill",
  "bistro",
  "cocktails",
]);

/** Cut at the first &, | or "(", then drop trailing Market, Deli, Restaurant and friends. */
export function coreName(name: string): string {
  const cut = name.split(/[&|(]/)[0];
  const words = normalizeForMatch(cut).split(" ").filter(Boolean);
  while (words.length > 1 && TRAILING_WORDS.has(words[words.length - 1])) {
    words.pop();
  }
  return words.join(" ");
}

function letterCount(value: string) {
  return (value.match(/\p{L}/gu) ?? []).length;
}

function candidatesFor(place: Place): string[] {
  const names = [normalizeForMatch(place.name), normalizeForMatch(place.id.replace(/-/g, " "))];
  const core = coreName(place.name);
  if (letterCount(core) >= 6) names.push(core);
  return [...new Set(names.filter(Boolean))];
}

export function handlesIn(text: string): string[] {
  return [...text.matchAll(/@([A-Za-z0-9_.]+)/g)].map((match) => match[1].replace(/\.+$/, ""));
}

/**
 * A saved place the text names: its full name, its id with dashes as spaces,
 * or its core name (6+ letters), as whole words; or an @handle equal to one of
 * those with spaces removed. The longest match wins.
 */
export function matchSavedPlace(text: string, places: Place[]): Place | null {
  const haystack = ` ${normalizeForMatch(text)} `;
  const handles = handlesIn(text).map((handle) => handle.toLocaleLowerCase().replace(/[_.]/g, ""));
  let best: { place: Place; length: number } | null = null;
  for (const place of places) {
    for (const candidate of candidatesFor(place)) {
      const squashed = candidate.replace(/ /g, "");
      const hit = haystack.includes(` ${candidate} `) || handles.includes(squashed);
      if (hit && (!best || candidate.length > best.length)) {
        best = { place, length: candidate.length };
      }
    }
  }
  return best?.place ?? null;
}

/** The first @handle with _ and . as spaces, title-cased: "@asa_ramen" is "Asa Ramen". */
export function guessNameFromText(text: string): string {
  const handle = handlesIn(text)[0];
  if (!handle) return "";
  return handle
    .replace(/[_.]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toLocaleUpperCase() + word.slice(1))
    .join(" ");
}

/** The caption with links taken out, for the place's note. */
export function captionWithoutLinks(text: string): string {
  return text
    .replace(/https?:\/\/\S+/gi, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

const MOOD_WORDS: Array<[RegExp, string[]]> = [
  [/\bcocktails?\b/, ["Date night", "Late night"]],
  [/\bcoffee\b/, ["Cozy"]],
  [/\b(tacos?|burgers?|sandwich(es)?)\b/, ["Quick bite"]],
  [/\bdesserts?\b/, ["Sweet tooth"]],
  [/\bbrunch\b/, ["Brunch"]],
];

/** Mood keys guessed from caption words. */
export function guessMoods(text: string): string[] {
  const normalized = normalizeForMatch(text);
  const moods: string[] = [];
  MOOD_WORDS.forEach(([pattern, found]) => {
    if (pattern.test(normalized)) {
      found.forEach((mood) => {
        if (!moods.includes(mood)) moods.push(mood);
      });
    }
  });
  return moods;
}

export interface LookupResult {
  key: string;
  name: string;
  street: string;
  city: string | null;
  address: string;
  cuisine: string;
  lat: number;
  lng: number;
}

interface NominatimAddress {
  house_number?: string;
  road?: string;
  city?: string;
  town?: string;
  village?: string;
  hamlet?: string;
  suburb?: string;
  postcode?: string;
  "ISO3166-2-lvl4"?: string;
}

interface NominatimPlace {
  place_id: number;
  name?: string;
  display_name: string;
  lat: string;
  lon: string;
  type?: string;
  address?: NominatimAddress;
}

let lastLookupAt = 0;

/**
 * At most one request a second (Nominatim's usage policy). Each call books its
 * slot before waiting, so two calls waiting at once can't fire together. Every
 * Nominatim call in the app goes through this one (R5's town search too).
 */
export async function throttleNominatim() {
  const slot = Math.max(Date.now(), lastLookupAt + 1000);
  lastLookupAt = slot;
  const wait = slot - Date.now();
  if (wait > 0) await new Promise((resolve) => window.setTimeout(resolve, wait));
}

function titleCase(value: string) {
  return value.replace(/_/g, " ").replace(/\b\p{L}/gu, (letter) => letter.toLocaleUpperCase());
}

/**
 * Looks a name up on OpenStreetMap's Nominatim, biased to the Wasatch Front but
 * not limited to it. No custom headers: the browser's Referer identifies the app.
 * Throws on a network error so the caller can offer "save with just the name".
 */
export async function lookUpPlace(name: string): Promise<LookupResult[]> {
  await throttleNominatim();
  const params = new URLSearchParams({
    format: "jsonv2",
    limit: "5",
    countrycodes: "us",
    addressdetails: "1",
    viewbox: "-112.1,40.82,-111.45,39.93",
    bounded: "0",
    q: name,
  });
  const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`);
  if (!response.ok) throw new Error(`Lookup failed: ${response.status}`);
  const places = (await response.json()) as NominatimPlace[];
  return places.slice(0, 5).map((place) => {
    const address = place.address ?? {};
    const city =
      address.city ?? address.town ?? address.village ?? address.hamlet ?? address.suburb ?? null;
    const state = address["ISO3166-2-lvl4"]?.replace(/^US-/, "") ?? "";
    const street = [address.house_number, address.road].filter(Boolean).join(" ");
    const cityLine = city ? [city, state].filter(Boolean).join(", ") : null;
    const fullAddress = [street, cityLine, address.postcode]
      .filter(Boolean)
      .join(", ")
      .replace(/, (\d{5})$/, " $1");
    return {
      key: String(place.place_id),
      name: place.name || place.display_name.split(",")[0],
      street,
      city: cityLine,
      address: fullAddress || place.display_name,
      cuisine: place.type ? titleCase(place.type) : "Restaurant",
      lat: Number(place.lat),
      lng: Number(place.lon),
    };
  });
}
