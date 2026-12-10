import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
} from "react";
import data from "../data/loadPlaces";
import { hourOf, now, todayString } from "./clock";
import { ROAD_FACTOR, haversineMiles, type LatLng } from "./geo";
import {
  REAL_KEY,
  modeFromLaunch,
  readStorage,
  removeStorage,
  saveModeChoice,
  setCurrentMode,
  writeStorage,
  type AppMode,
} from "./mode";
import { collectUnusedPhotos, referencedPhotoIds } from "./photos";
import { parseSaved, serializeState } from "./saved";
import type {
  Capture,
  FindFilters,
  LogDraft,
  Place,
  PlaceList,
  PlacesState,
  SavedState,
  Source,
  Visit,
} from "./types";

function fnv1a(value: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash;
}

const recentSeedIds = new Set(data.recentlySaved);
const seedSaveOrder = [
  ...data.places
    .filter((place) => !recentSeedIds.has(place.id))
    .sort(
      (first, second) =>
        fnv1a(first.id) - fnv1a(second.id) ||
        first.id.localeCompare(second.id),
    ),
  ...[...data.recentlySaved]
    .reverse()
    .map((placeId) => data.places.find((place) => place.id === placeId))
    .filter((place): place is Place => Boolean(place)),
].filter((place) => place.share !== 1);

const seedEntryNumbers = new Map(
  seedSaveOrder.map((place, index) => [place.id, index + 1]),
);

function seedEntryNumber(placeId: string): number | undefined {
  return seedEntryNumbers.get(placeId);
}

function nextEntryNumber(places: Place[]): number {
  return Math.max(
    seedEntryNumbers.size,
    ...places.map((place) => place.entryNumber ?? 0),
  ) + 1;
}

function withEntryNumber(place: Place): Place {
  return {
    ...place,
    entryNumber: place.entryNumber ?? seedEntryNumber(place.id),
  };
}

type PlacesAction =
  | { type: "setFindFilters"; filters: Partial<FindFilters> }
  | { type: "resetFindFilters" }
  | { type: "toggleKeptMood"; placeId: string; mood: string }
  | { type: "setPlaceMoods"; placeId: string; moods: string[] }
  | { type: "togglePlaceList"; placeId: string; listId: string }
  | { type: "addList"; list: PlaceList }
  | { type: "renameList"; listId: string; name: string }
  | { type: "startEmpty" }
  | { type: "setImportedPlaceIds"; placeIds: string[] }
  | { type: "setLocationEnabled"; enabled: boolean }
  | { type: "setDistanceUnit"; unit: "miles" | "km" }
  | { type: "setGuidebookOpensOn"; view: "newest" | "top" }
  | { type: "setGuessedMoods"; enabled: boolean }
  | { type: "setMapStyle"; mapStyle: "streets" | "drawn" }
  | { type: "toggleSourceConnection"; sourceName: string }
  | { type: "connectSources"; sourceNames: string[]; lastImport: string }
  | { type: "addMood"; mood: string }
  | { type: "resetSeed" }
  | { type: "startLogDraft"; placeId: string }
  | { type: "startEditLogDraft"; visitId: string }
  | { type: "discardLogDraft" }
  | {
      type: "saveLogVisit";
      visit: Visit;
      moodStates: Record<string, "guessed" | "kept" | "off">;
    }
  | { type: "setLogDraft"; draft: Partial<LogDraft> }
  | { type: "resetLogDraft" }
  | { type: "addVisit"; visit: Visit }
  | { type: "addPlace"; place: Place }
  | {
      type: "saveSharedPlace";
      place: Place;
      listIds: string[];
      note: string;
      from: string;
    }
  | { type: "setLists"; lists: PlaceList[] }
  | { type: "addCapture"; capture: Capture }
  | { type: "replaceState"; state: PlacesState };

export type LocationStatus = "idle" | "asking" | "on" | "off";

export interface DeviceLocation {
  status: LocationStatus;
  lat: number | null;
  lng: number | null;
}

export const BLOCKED_LOCATION_NOTICE =
  "Your browser is blocking location for this site. Allow it in its settings.";

export interface Notice {
  id: number;
  message: string;
  action?: "profile";
}

interface PlacesContextValue {
  state: PlacesState;
  dispatch: Dispatch<PlacesAction>;
  placeById: (id: string | null | undefined) => Place | undefined;
  visitsForPlace: (placeId: string) => Visit[];
  mode: AppMode;
  /** Bumps each minute in Real mode; reading it keeps a component on the clock. */
  clockTick: number;
  /** Switches to Demo (never deletes Real data). */
  switchToDemo: () => void;
  /** Switches to Real if it has saved data; false means "ask first". */
  switchToReal: () => boolean;
  /** Real mode from the data: every place, no visits. Saves at once. */
  startReal: () => void;
  /** Real "Start over": clears the saved data and starts Real fresh. */
  restartReal: () => void;
  /** Loads a checked backup into Real mode (switching to Real) and saves it. */
  restoreBackup: (saved: SavedState) => void;
  /** Real only: the device location, asked for on first use (RM2b). */
  location: DeviceLocation;
  /** Asks once (or again, when the person turns Location on). No-op in Demo. */
  requestLocation: (userInitiated?: boolean) => void;
  /** Profile's Location switch: in Real, turning it on asks the browser again. */
  setLocationPreference: (enabled: boolean) => void;
  /** True in Real when distances fall back to data.origin. */
  locationOff: boolean;
  /** Where distances are measured from: the fix in Real, else data.origin. */
  here: LatLng | null;
  /** A place's map position: glat/glng in Real when present, else lat/lng. */
  positionOf: (place: Place) => LatLng | null;
  /** Miles to a place: place.mi in Demo, haversine x 1.25 from here in Real. */
  milesTo: (place: Place) => number | null;
  notice: Notice | null;
  showNotice: (message: string, action?: Notice["action"]) => void;
  dismissNotice: () => void;
}

const emptyFilters: FindFilters = {
  search: "",
  moods: [],
  cuisines: [],
  listIds: [],
  openNow: false,
  notBeenYet: false,
  maxDistance: null,
  view: "list",
  region: null,
};

function freshLogDraft(placeId: string | null = null): LogDraft {
  return {
    visitId: null,
    placeId,
    date: todayString(),
    rating: null,
    dishes: [],
    note: "",
    moodStates: {},
    isDirty: false,
  };
}

function disconnectedSources(sources: Source[]): Source[] {
  return sources.map((source) => ({
    ...source,
    connected: false,
    lastImport: undefined,
  }));
}

/** Saved sources are kept only if every row looks like one; otherwise the fallback. */
function savedSources(value: unknown, fallback: Source[]): Source[] {
  if (!Array.isArray(value)) return fallback;
  const valid = value.every(
    (source) =>
      typeof source === "object" &&
      source !== null &&
      typeof (source as Source).name === "string" &&
      typeof (source as Source).connected === "boolean",
  );
  return valid ? (value as Source[]) : fallback;
}

function createInitialState(): PlacesState {
  const {
    now,
    origin,
    moods,
    quickMoods,
    cuisineGroups,
    quickCuisines,
    lists,
    sources,
    ratingLabels,
    verdicts,
    recentlySaved,
    logGuess,
    fuzzyChecks,
    shareDemo,
    map,
    places: allPlaces,
    visits,
  } = data;
  const places = allPlaces
    .filter((place) => place.share !== 1)
    .map(withEntryNumber);

  return {
    now,
    origin,
    moods,
    quickMoods,
    cuisineGroups,
    quickCuisines,
    lists,
    // R2: connected means picked. Demo starts with nothing connected; the
    // import (or Real's pooled start) connects what was really pulled in.
    sources: disconnectedSources(sources),
    ratingLabels,
    verdicts,
    recentlySaved,
    logGuess,
    fuzzyChecks,
    shareDemo,
    map,
    places,
    visits,
    captures: [],
    keptMoods: Object.fromEntries(
      places.map((place) => [place.id, [...place.moods]]),
    ),
    confirmedMoods: Object.fromEntries(places.map((place) => [place.id, []])),
    preferences: {
      locationEnabled: true,
      distanceUnit: "miles",
      guidebookOpensOn: "newest",
      guessedMoods: true,
      mapStyle: "drawn",
    },
    findFilters: { ...emptyFilters },
    logDraft: freshLogDraft(),
  };
}

/** Real mode from the data: every place (Hide & Seek too), lists as in the data, moods as guessed, no visits. */
function createRealInitialState(): PlacesState {
  const base = createInitialState();
  const numbered = data.places.map(withEntryNumber);
  let next = seedEntryNumbers.size;
  const places = numbered.map((place) =>
    place.entryNumber === undefined
      ? { ...place, share: undefined, entryNumber: (next += 1) }
      : { ...place, share: undefined },
  );
  return {
    ...base,
    places,
    visits: [],
    // The 106 pooled places really came from these, so they show connected.
    sources: data.sources,
    keptMoods: Object.fromEntries(
      places.map((place) => [place.id, [...place.moods]]),
    ),
    confirmedMoods: Object.fromEntries(places.map((place) => [place.id, []])),
    preferences: { ...base.preferences, mapStyle: "streets" },
  };
}

/** Real state from a saved copy, with anything it lacks taken from a fresh Real start. */
export function hydrateSaved(saved: SavedState): PlacesState {
  const base = createRealInitialState();
  const places = saved.places;
  return {
    ...base,
    places,
    lists: Array.isArray(saved.lists) ? saved.lists : base.lists,
    // Saves from before R2 have no sources: they began from the pooled places.
    sources: savedSources(saved.sources, base.sources),
    visits: Array.isArray(saved.visits) ? saved.visits : [],
    moods: Array.isArray(saved.moods) ? saved.moods : base.moods,
    keptMoods:
      saved.keptMoods ??
      Object.fromEntries(places.map((place) => [place.id, [...place.moods]])),
    confirmedMoods:
      saved.confirmedMoods ??
      Object.fromEntries(places.map((place) => [place.id, []])),
    recentlySaved: Array.isArray(saved.recentlySaved)
      ? saved.recentlySaved
      : base.recentlySaved,
    preferences: { ...base.preferences, ...saved.preferences },
    logDraft: saved.logDraft
      ? { ...freshLogDraft(), ...saved.logDraft }
      : freshLogDraft(),
    captures: Array.isArray(saved.captures) ? saved.captures : [],
  };
}

interface RealLoad {
  state: PlacesState;
  notice: string | null;
  /** True when unreadable data couldn't be set aside: saving stays off so it isn't overwritten. */
  blocked: boolean;
}

const BROKEN_NOTICE = "Couldn't read your saved data. Nothing was deleted.";
const BROKEN_BLOCKED_NOTICE =
  "Couldn't read your saved data. Nothing was deleted, and nothing new saves until this phone has more room.";
export const FULL_NOTICE =
  "This phone's out of room for the app. Back up, then clear some photos.";

/** Never treats unreadable data as empty: it's copied aside before Real starts fresh. */
function loadReal(): RealLoad {
  const raw = readStorage(REAL_KEY);
  if (raw === null) {
    return { state: createRealInitialState(), notice: null, blocked: false };
  }
  const saved = parseSaved(raw);
  if (saved) return { state: hydrateSaved(saved), notice: null, blocked: false };
  const setAside = writeStorage(`ofc-real-broken-${Date.now()}`, raw);
  return {
    state: createRealInitialState(),
    notice: setAside ? BROKEN_NOTICE : BROKEN_BLOCKED_NOTICE,
    blocked: !setAside,
  };
}

interface Boot extends RealLoad {
  mode: AppMode;
}

let boot: Boot | null = null;

/** Runs once per page load (not per render), so StrictMode can't set data aside twice. */
function getBoot(): Boot {
  if (boot) return boot;
  const mode = modeFromLaunch();
  boot =
    mode === "real"
      ? { mode, ...loadReal() }
      : { mode, state: createInitialState(), notice: null, blocked: false };
  return boot;
}

function placesReducer(state: PlacesState, action: PlacesAction): PlacesState {
  switch (action.type) {
    case "replaceState":
      return action.state;
    case "setFindFilters":
      return {
        ...state,
        findFilters: { ...state.findFilters, ...action.filters },
      };
    case "resetFindFilters":
      return { ...state, findFilters: { ...emptyFilters } };
    case "toggleKeptMood": {
      if (!state.places.some((place) => place.id === action.placeId)) {
        return state;
      }
      const currentMoods = state.keptMoods[action.placeId] ?? [];
      const nextMoods = currentMoods.includes(action.mood)
        ? currentMoods.filter((mood) => mood !== action.mood)
        : [...currentMoods, action.mood];
      return {
        ...state,
        keptMoods: { ...state.keptMoods, [action.placeId]: nextMoods },
        confirmedMoods: {
          ...state.confirmedMoods,
          [action.placeId]: nextMoods,
        },
      };
    }
    case "setPlaceMoods":
      if (!state.places.some((place) => place.id === action.placeId)) {
        return state;
      }
      return {
        ...state,
        keptMoods: {
          ...state.keptMoods,
          [action.placeId]: action.moods,
        },
        confirmedMoods: {
          ...state.confirmedMoods,
          [action.placeId]: action.moods,
        },
      };
    case "togglePlaceList":
      return {
        ...state,
        places: state.places.map((place) => {
          if (place.id !== action.placeId) return place;
          const lists = place.lists.includes(action.listId)
            ? place.lists.filter((listId) => listId !== action.listId)
            : [...place.lists, action.listId];
          return { ...place, lists };
        }),
      };
    case "addList":
      return { ...state, lists: [...state.lists, action.list] };
    case "renameList":
      return {
        ...state,
        lists: state.lists.map((list) =>
          list.id === action.listId
            ? { ...list, name: action.name }
            : list,
        ),
      };
    case "startEmpty":
      return {
        ...state,
        sources: disconnectedSources(state.sources),
        places: [],
        lists: [],
        visits: [],
        keptMoods: {},
        confirmedMoods: {},
        findFilters: { ...emptyFilters },
        logDraft: freshLogDraft(),
      };
    case "setImportedPlaceIds": {
      const placeIds = new Set(action.placeIds);
      const seedPlaceIds = new Set(data.places.map((place) => place.id));
      const heldBackPlaceIds = new Set(
        data.places
          .filter((place) => place.share === 1)
          .map((place) => place.id),
      );
      const importedPlaces = data.places
        .filter((place) => place.share !== 1 && placeIds.has(place.id))
        .map(withEntryNumber);
      const places = [
        ...importedPlaces,
        ...state.places.filter(
          (place) =>
            !seedPlaceIds.has(place.id) || heldBackPlaceIds.has(place.id),
        ),
      ];
      const importedIds = new Set(places.map((place) => place.id));
      const seedVisitIds = new Set(data.visits.map((visit) => visit.id));
      const seedLists = data.lists;
      const seedListIds = new Set(seedLists.map((list) => list.id));
      return {
        ...state,
        places,
        lists: [
          ...seedLists,
          ...state.lists.filter((list) => !seedListIds.has(list.id)),
        ],
        visits: [
          ...state.visits.filter((visit) => !seedVisitIds.has(visit.id)),
          ...data.visits.filter((visit) => importedIds.has(visit.placeId)),
        ],
        keptMoods: Object.fromEntries(
          places.map((place) => [
            place.id,
            state.keptMoods[place.id] ?? [...place.moods],
          ]),
        ),
        confirmedMoods: Object.fromEntries(
          places.map((place) => [
            place.id,
            state.confirmedMoods[place.id] ?? [],
          ]),
        ),
      };
    }
    case "setLocationEnabled":
      return {
        ...state,
        preferences: {
          ...state.preferences,
          locationEnabled: action.enabled,
        },
      };
    case "setDistanceUnit":
      return {
        ...state,
        preferences: {
          ...state.preferences,
          distanceUnit: action.unit,
        },
      };
    case "setGuidebookOpensOn":
      return {
        ...state,
        preferences: {
          ...state.preferences,
          guidebookOpensOn: action.view,
        },
      };
    case "setGuessedMoods":
      return {
        ...state,
        preferences: {
          ...state.preferences,
          guessedMoods: action.enabled,
        },
      };
    case "setMapStyle":
      return {
        ...state,
        preferences: { ...state.preferences, mapStyle: action.mapStyle },
      };
    case "toggleSourceConnection":
      return {
        ...state,
        sources: state.sources.map((source) =>
          source.name === action.sourceName
            ? {
                ...source,
                connected: !source.connected,
                on: !source.connected,
              }
            : source,
        ),
      };
    case "connectSources": {
      const picked = new Set(action.sourceNames);
      return {
        ...state,
        sources: state.sources.map((source) =>
          picked.has(source.name)
            ? {
                ...source,
                on: true,
                connected: true,
                lastImport: action.lastImport,
              }
            : { ...source, on: false, connected: false, lastImport: undefined },
        ),
      };
    }
    case "addMood": {
      const mood = action.mood.trim();
      if (
        !mood ||
        state.moods.some(
          (current) =>
            current.toLocaleLowerCase() === mood.toLocaleLowerCase(),
        )
      ) {
        return state;
      }
      return { ...state, moods: [...state.moods, mood] };
    }
    case "resetSeed":
      return createInitialState();
    case "startLogDraft": {
      if (
        state.logDraft.placeId === action.placeId &&
        state.logDraft.isDirty
      ) {
        return state;
      }
      const moods = state.keptMoods[action.placeId] ?? [];
      const confirmed = new Set(state.confirmedMoods[action.placeId] ?? []);
      return {
        ...state,
        logDraft: {
          ...freshLogDraft(action.placeId),
          moodStates: Object.fromEntries(
            moods.map((mood) => [
              mood,
              confirmed.has(mood) ? "kept" : "guessed",
            ]),
          ),
        },
      };
    }
    case "startEditLogDraft": {
      if (
        state.logDraft.visitId === action.visitId &&
        state.logDraft.isDirty
      ) {
        return state;
      }
      const visit = state.visits.find(
        (candidate) => candidate.id === action.visitId,
      );
      if (!visit) return state;
      const moods = state.keptMoods[visit.placeId] ?? [];
      const confirmed = new Set(state.confirmedMoods[visit.placeId] ?? []);
      return {
        ...state,
        logDraft: {
          visitId: visit.id,
          placeId: visit.placeId,
          date: visit.date,
          rating: visit.rating,
          dishes: visit.dishes.map((dish) => ({ ...dish })),
          note: visit.note,
          moodStates: Object.fromEntries(
            moods.map((mood) => [
              mood,
              confirmed.has(mood) ? "kept" : "guessed",
            ]),
          ),
          isDirty: false,
        },
      };
    }
    case "discardLogDraft":
      return { ...state, logDraft: freshLogDraft() };
    case "saveLogVisit": {
      const currentMoods = state.keptMoods[action.visit.placeId] ?? [];
      const nextMoods = currentMoods.filter(
        (mood) => action.moodStates[mood] !== "off",
      );
      const nextConfirmed = new Set<string>();
      Object.entries(action.moodStates).forEach(([mood, moodState]) => {
        if (moodState === "kept" && nextMoods.includes(mood)) {
          nextConfirmed.add(mood);
        }
      });
      return {
        ...state,
        visits: state.visits.some((visit) => visit.id === action.visit.id)
          ? state.visits.map((visit) =>
              visit.id === action.visit.id ? action.visit : visit,
            )
          : [action.visit, ...state.visits],
        keptMoods: {
          ...state.keptMoods,
          [action.visit.placeId]: nextMoods,
        },
        confirmedMoods: {
          ...state.confirmedMoods,
          [action.visit.placeId]: [...nextConfirmed],
        },
        logDraft: freshLogDraft(),
      };
    }
    case "setLogDraft":
      return {
        ...state,
        logDraft: {
          ...state.logDraft,
          ...action.draft,
          isDirty: true,
        },
      };
    case "resetLogDraft":
      return { ...state, logDraft: freshLogDraft(state.logGuess.placeId) };
    case "addVisit":
      return {
        ...state,
        visits: [...state.visits, action.visit],
        logDraft: freshLogDraft(),
      };
    case "addPlace":
      if (state.places.some((place) => place.id === action.place.id)) {
        return state;
      }
      return {
        ...state,
        places: [
          ...state.places,
          {
            ...action.place,
            entryNumber:
              action.place.entryNumber ?? nextEntryNumber(state.places),
          },
        ],
        keptMoods: {
          ...state.keptMoods,
          [action.place.id]: [...action.place.moods],
        },
        confirmedMoods: { ...state.confirmedMoods, [action.place.id]: [] },
      };
    case "saveSharedPlace": {
      if (state.places.some((place) => place.id === action.place.id)) {
        return state;
      }
      const place: Place = {
        ...action.place,
        entryNumber:
          action.place.entryNumber ?? nextEntryNumber(state.places),
        share: undefined,
        lists: action.listIds,
        note: action.note.trim() || undefined,
        from: action.from,
      };
      return {
        ...state,
        places: [...state.places, place],
        recentlySaved: [
          place.id,
          ...state.recentlySaved.filter((placeId) => placeId !== place.id),
        ],
        keptMoods: {
          ...state.keptMoods,
          [place.id]: [...place.moods],
        },
        confirmedMoods: { ...state.confirmedMoods, [place.id]: [] },
      };
    }
    case "setLists":
      return { ...state, lists: action.lists };
    case "addCapture":
      return { ...state, captures: [...state.captures, action.capture] };
  }
}

const PlacesContext = createContext<PlacesContextValue | null>(null);

export function PlacesProvider({ children }: { children: ReactNode }) {
  const initial = getBoot();
  const [mode, setMode] = useState<AppMode>(initial.mode);
  setCurrentMode(mode);
  const [state, dispatch] = useReducer(placesReducer, initial.state);
  const [notice, setNotice] = useState<Notice | null>(() =>
    initial.notice ? { id: 1, message: initial.notice } : null,
  );
  const blockedRef = useRef(initial.blocked);
  const [clockTick, setClockTick] = useState(0);

  // Real only: re-render on each new minute so open/closed and "Today" stay true.
  useEffect(() => {
    if (mode !== "real") return;
    let timer = 0;
    const schedule = () => {
      const msToNextMinute = 60000 - (Date.now() % 60000) + 50;
      timer = window.setTimeout(() => {
        setClockTick((tick) => tick + 1);
        schedule();
      }, msToNextMinute);
    };
    schedule();
    return () => window.clearTimeout(timer);
  }, [mode]);
  const pendingRef = useRef<PlacesState | null>(null);
  const warnedFullRef = useRef(false);
  const demoSnapshotRef = useRef<PlacesState | null>(null);
  const visitCountRef = useRef(initial.state.visits.length);
  const skipNudgeRef = useRef(false);

  const showNotice = useCallback(
    (message: string, action?: Notice["action"]) =>
      setNotice({ id: Date.now(), message, action }),
    [],
  );
  const dismissNotice = useCallback(() => setNotice(null), []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(
      () => setNotice((current) => (current?.id === notice.id ? null : current)),
      notice.action ? 5000 : 3600,
    );
    return () => window.clearTimeout(timer);
  }, [notice]);

  const writeReal = useCallback(
    (snapshot: PlacesState) => {
      pendingRef.current = null;
      if (blockedRef.current) return;
      const ok = writeStorage(REAL_KEY, JSON.stringify(serializeState(snapshot)));
      if (!ok && !warnedFullRef.current) {
        warnedFullRef.current = true;
        showNotice(FULL_NOTICE);
      }
    },
    [showNotice],
  );

  const flushReal = useCallback(() => {
    if (pendingRef.current) writeReal(pendingRef.current);
  }, [writeReal]);

  // Real only: save after every change, debounced 300ms. Demo never writes.
  useEffect(() => {
    if (mode !== "real") return;
    pendingRef.current = state;
    const timer = window.setTimeout(flushReal, 300);
    return () => window.clearTimeout(timer);
  }, [flushReal, mode, state]);

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === "hidden") flushReal();
    };
    window.addEventListener("pagehide", flushReal);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("pagehide", flushReal);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [flushReal]);

  // Real only: drop stored photos no visit or draft uses (a removed dish, an
  // edited visit). Photos named in a set-aside unreadable copy are kept.
  useEffect(() => {
    if (mode !== "real") return;
    const timer = window.setTimeout(() => {
      const keep = referencedPhotoIds(state.visits, state.logDraft);
      try {
        for (let index = 0; index < window.localStorage.length; index += 1) {
          const key = window.localStorage.key(index);
          if (!key?.startsWith("ofc-real-broken-")) continue;
          const raw = window.localStorage.getItem(key) ?? "";
          raw.match(/ph-[a-z0-9]+-[a-z0-9]+/g)?.forEach((id) => keep.add(id));
        }
      } catch {
        return; // Can't see the set-aside copies, so don't delete anything.
      }
      collectUnusedPhotos(keep).catch(() => undefined);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [mode, state.logDraft, state.visits]);

  // Real only: every 5th visit logged, nudge toward a backup (its only safety net).
  useEffect(() => {
    const previous = visitCountRef.current;
    visitCountRef.current = state.visits.length;
    if (skipNudgeRef.current) {
      skipNudgeRef.current = false;
      return;
    }
    if (
      mode === "real" &&
      state.visits.length === previous + 1 &&
      state.visits.length % 5 === 0
    ) {
      showNotice("5 more visits in. Worth a backup?", "profile");
    }
  }, [mode, showNotice, state.visits.length]);

  const replaceState = useCallback((next: PlacesState) => {
    skipNudgeRef.current = true;
    dispatch({ type: "replaceState", state: next });
  }, []);

  const enterReal = useCallback(
    (next: PlacesState, blocked: boolean) => {
      if (mode === "demo") demoSnapshotRef.current = state;
      blockedRef.current = blocked;
      setCurrentMode("real");
      setMode("real");
      saveModeChoice("real");
      replaceState(next);
    },
    [mode, replaceState, state],
  );

  const switchToDemo = useCallback(() => {
    if (mode === "demo") return;
    flushReal();
    setCurrentMode("demo");
    setMode("demo");
    saveModeChoice("demo");
    replaceState(demoSnapshotRef.current ?? createInitialState());
  }, [flushReal, mode, replaceState]);

  const switchToReal = useCallback(() => {
    if (mode === "real") return true;
    if (readStorage(REAL_KEY) === null) return false;
    const loaded = loadReal();
    if (loaded.notice) showNotice(loaded.notice);
    enterReal(loaded.state, loaded.blocked);
    return true;
  }, [enterReal, mode, showNotice]);

  const startReal = useCallback(() => {
    const fresh = createRealInitialState();
    enterReal(fresh, false);
    writeReal(fresh);
  }, [enterReal, writeReal]);

  const restartReal = useCallback(() => {
    pendingRef.current = null;
    removeStorage(REAL_KEY);
    const fresh = createRealInitialState();
    blockedRef.current = false;
    replaceState(fresh);
    writeReal(fresh);
  }, [replaceState, writeReal]);

  const restoreBackup = useCallback(
    (saved: SavedState) => {
      pendingRef.current = null;
      const restored = hydrateSaved(saved);
      if (mode === "real") {
        blockedRef.current = false;
        replaceState(restored);
      } else {
        enterReal(restored, false);
      }
      writeReal(restored);
    },
    [enterReal, mode, replaceState, writeReal],
  );

  const [location, setLocation] = useState<DeviceLocation>({
    status: "idle",
    lat: null,
    lng: null,
  });
  const locationRef = useRef(location);
  locationRef.current = location;
  const watchIdRef = useRef<number | null>(null);
  const locationEnabledRef = useRef(state.preferences.locationEnabled);
  locationEnabledRef.current = state.preferences.locationEnabled;

  const stopWatch = useCallback(() => {
    if (watchIdRef.current !== null && "geolocation" in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }
    watchIdRef.current = null;
  }, []);

  const startWatch = useCallback(() => {
    if (watchIdRef.current !== null || !("geolocation" in navigator)) return;
    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const next = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        const current = locationRef.current;
        // Only move when it's more than 0.1 mi, so lists don't reshuffle on GPS jitter.
        if (
          current.status === "on" &&
          current.lat !== null &&
          current.lng !== null &&
          haversineMiles({ lat: current.lat, lng: current.lng }, next) <= 0.1
        ) {
          return;
        }
        setLocation({ status: "on", ...next });
      },
      () => undefined,
      { enableHighAccuracy: true, maximumAge: 30000 },
    );
  }, []);

  const locationFailed = useCallback(
    (blocked: boolean, userInitiated: boolean) => {
      stopWatch();
      setLocation({ status: "off", lat: null, lng: null });
      dispatch({ type: "setLocationEnabled", enabled: false });
      if (blocked && userInitiated) showNotice(BLOCKED_LOCATION_NOTICE);
    },
    [showNotice, stopWatch],
  );

  const requestLocation = useCallback(
    (userInitiated = false) => {
      if (mode !== "real") return;
      if (!userInitiated) {
        if (locationRef.current.status !== "idle") return;
        if (!locationEnabledRef.current) {
          setLocation({ status: "off", lat: null, lng: null });
          return;
        }
      }
      if (!("geolocation" in navigator)) {
        locationFailed(true, userInitiated);
        return;
      }
      setLocation((current) => ({ ...current, status: "asking" }));
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            status: "on",
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          startWatch();
        },
        (error) =>
          locationFailed(error.code === error.PERMISSION_DENIED, userInitiated),
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
      );
    },
    [locationFailed, mode, startWatch],
  );

  const setLocationPreference = useCallback(
    (enabled: boolean) => {
      dispatch({ type: "setLocationEnabled", enabled });
      if (mode !== "real") return;
      if (enabled) {
        requestLocation(true);
      } else {
        stopWatch();
        setLocation({ status: "off", lat: null, lng: null });
      }
    },
    [mode, requestLocation, stopWatch],
  );

  // Leaving Real drops the watch; Demo never touches location.
  useEffect(() => {
    if (mode === "real") return;
    stopWatch();
    setLocation({ status: "idle", lat: null, lng: null });
  }, [mode, stopWatch]);

  // Watch only while the app is visible.
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden") stopWatch();
      else if (mode === "real" && locationRef.current.status === "on") {
        startWatch();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      stopWatch();
    };
  }, [mode, startWatch, stopWatch]);

  const value = useMemo<PlacesContextValue>(() => {
    const placesById = new Map(state.places.map((place) => [place.id, place]));
    const visitsByPlace = new Map<string, Visit[]>();

    state.visits.forEach((visit) => {
      visitsByPlace.set(visit.placeId, [
        ...(visitsByPlace.get(visit.placeId) ?? []),
        visit,
      ]);
    });

    const real = mode === "real";
    const origin =
      state.origin.lat !== null && state.origin.lng !== null
        ? { lat: state.origin.lat, lng: state.origin.lng }
        : null;
    const here =
      real &&
      location.status === "on" &&
      location.lat !== null &&
      location.lng !== null
        ? { lat: location.lat, lng: location.lng }
        : origin;
    const positionOf = (place: Place): LatLng | null => {
      if (real && place.glat != null && place.glng != null) {
        return { lat: place.glat, lng: place.glng };
      }
      return place.lat !== null && place.lng !== null
        ? { lat: place.lat, lng: place.lng }
        : null;
    };
    const milesTo = (place: Place): number | null => {
      if (!real) return place.mi;
      const position = positionOf(place);
      if (!position || !here) return null;
      return haversineMiles(here, position) * ROAD_FACTOR;
    };

    return {
      state,
      dispatch,
      location,
      requestLocation,
      setLocationPreference,
      locationOff: real && location.status === "off",
      here,
      positionOf,
      milesTo,
      placeById: (id) => (id ? placesById.get(id) : undefined),
      visitsForPlace: (placeId) => visitsByPlace.get(placeId) ?? [],
      mode,
      clockTick,
      switchToDemo,
      switchToReal,
      startReal,
      restartReal,
      restoreBackup,
      notice,
      showNotice,
      dismissNotice,
    };
  }, [
    clockTick,
    dismissNotice,
    location,
    mode,
    requestLocation,
    setLocationPreference,
    notice,
    restartReal,
    restoreBackup,
    showNotice,
    startReal,
    state,
    switchToDemo,
    switchToReal,
  ]);

  return (
    <PlacesContext.Provider value={value}>{children}</PlacesContext.Provider>
  );
}

export function usePlaces() {
  const context = useContext(PlacesContext);

  if (!context) {
    throw new Error("usePlaces must be used within a PlacesProvider.");
  }

  return context;
}

export function distanceLabel(
  mi: number | null | undefined,
  unit: "miles" | "km" = "miles",
): string {
  if (mi == null || !Number.isFinite(mi)) return "—";
  const distance = unit === "km" ? mi * 1.609 : mi;
  const value =
    distance < 10 ? distance.toFixed(1) : Math.round(distance).toString();
  return `${value} ${unit === "km" ? "km" : "mi"}`;
}

/**
 * Hours are [open, close] in decimal 24h; close past 24 runs after midnight
 * ([16, 25] is 4 PM to 1 AM). Open if open <= h < close, or if it's still open
 * from yesterday (close > 24 and h < close - 24). Null hours: unknown.
 */
export function isOpenNow(place: Place): boolean | null {
  if (!place.hours) return null;

  const [open, rawClose] = place.hours;
  const close = rawClose < open ? rawClose + 24 : rawClose;
  const hour = hourOf(now());

  return (open <= hour && hour < close) || (close > 24 && hour < close - 24);
}
