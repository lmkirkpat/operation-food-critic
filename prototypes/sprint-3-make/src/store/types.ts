export type PlaceStatus = "closed" | "moved" | "popup";

export interface Place {
  id: string;
  entryNumber?: number;
  name: string;
  cuisine: string;
  groups: string[];
  city: string | null;
  address: string;
  src: string[];
  from: string;
  lists: string[];
  note?: string;
  google: number | null;
  lat: number | null;
  lng: number | null;
  /** Geocoded from the address (2026-12-01). Real mode's position when present; Demo ignores it. */
  glat?: number | null;
  glng?: number | null;
  mi: number | null;
  moods: string[];
  hours: [number, number] | null;
  locs?: number | null;
  status?: PlaceStatus;
  fig?: number;
  share?: number;
}

export interface PlaceList {
  id: string;
  name: string;
  from: string;
}

export interface Dish {
  name: string;
  verdict: string | null;
  /** A photo in IndexedDB (Real) or memory (Demo); see store/photos.ts. */
  photoId?: string;
}

export interface Visit {
  id: string;
  placeId: string;
  date: string;
  rating: number | null;
  dishes: Dish[];
  note: string;
}

export interface FindFilters {
  search: string;
  moods: string[];
  cuisines: string[];
  listIds: string[];
  openNow: boolean;
  notBeenYet: boolean;
  maxDistance: number | null;
  view: "list" | "map";
  region: "utah-county" | "salt-lake" | "farther" | null;
}

export interface LogDraft {
  visitId: string | null;
  placeId: string | null;
  date: string;
  rating: number | null;
  dishes: Dish[];
  note: string;
  moodStates: Record<string, "guessed" | "kept" | "off">;
  isDirty: boolean;
}

export interface MapView {
  id: string;
  label: string;
  n: number;
  w: number;
  s: number;
  e: number;
}

export interface MapData {
  default: string;
  views: MapView[];
  roads: Array<{ name: string; pts: Array<[number, number]> }>;
  lakes: Array<{
    name: string;
    lat: number;
    lng: number;
    rLat: number;
    rLng: number;
  }>;
  labels: Array<[string, number, number]>;
}

export interface Source {
  name: string;
  label?: string;
  on: boolean;
  connected: boolean;
  lastImport?: string;
  blurb: string;
}

export interface FuzzyCheck {
  savedAs: string;
  source: string;
  placeId: string;
  why: string;
}

export interface PlacesData {
  now: { time: number; label: string };
  origin: { label: string; lat: number | null; lng: number | null };
  moods: string[];
  quickMoods: string[];
  cuisineGroups: string[];
  quickCuisines: string[];
  lists: PlaceList[];
  sources: Source[];
  ratingLabels: string[];
  verdicts: Array<{ id: string; label: string }>;
  recentlySaved: string[];
  logGuess: { placeId: string | null; nearby: string[] };
  fuzzyChecks: FuzzyCheck[];
  shareDemo: Record<string, unknown>;
  map: MapData;
  places: Place[];
  visits: Visit[];
}

/** One "Save from a link" save, timed from the sheet opening (Real mode only). */
export interface Capture {
  placeId: string;
  placeName: string;
  arrival: "paste" | "shortcut" | "android";
  seconds: number;
  date: string;
}

export interface PlacesState extends Omit<PlacesData, "places"> {
  places: Place[];
  captures: Capture[];
  keptMoods: Record<string, string[]>;
  confirmedMoods: Record<string, string[]>;
  preferences: {
    locationEnabled: boolean;
    distanceUnit: "miles" | "km";
    guidebookOpensOn: "newest" | "top";
    guessedMoods: boolean;
    /** RM7a: Real streets (Leaflet) or the drawn SVG map. Demo defaults to drawn. */
    mapStyle: "streets" | "drawn";
  };
  findFilters: FindFilters;
  logDraft: LogDraft;
}

/** What Real mode saves to localStorage, and what a backup file carries. */
export interface SavedState {
  version: number;
  savedAt: string;
  places: Place[];
  lists: PlaceList[];
  visits: Visit[];
  moods?: string[];
  keptMoods?: Record<string, string[]>;
  confirmedMoods?: Record<string, string[]>;
  recentlySaved?: string[];
  preferences?: Partial<PlacesState["preferences"]>;
  logDraft?: LogDraft;
  captures?: Capture[];
  /** Added in revision 1 (R2). Older saves lack it. */
  sources?: Source[];
}
