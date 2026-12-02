import {
  createContext,
  useContext,
  useMemo,
  useReducer,
  type Dispatch,
  type ReactNode,
} from "react";
import data from "../data/loadPlaces";
import type {
  FindFilters,
  LogDraft,
  Place,
  PlaceList,
  PlacesState,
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
  | { type: "toggleSourceConnection"; sourceName: string }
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
  | { type: "setLists"; lists: PlaceList[] };

interface PlacesContextValue {
  state: PlacesState;
  dispatch: Dispatch<PlacesAction>;
  placeById: (id: string | null | undefined) => Place | undefined;
  visitsForPlace: (placeId: string) => Visit[];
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
    date: new Date().toISOString().slice(0, 10),
    rating: null,
    dishes: [],
    note: "",
    moodStates: {},
    isDirty: false,
  };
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
    sources,
    ratingLabels,
    verdicts,
    recentlySaved,
    logGuess,
    fuzzyChecks,
    shareDemo,
    map,
    places,
    visits,
    keptMoods: Object.fromEntries(
      places.map((place) => [place.id, [...place.moods]]),
    ),
    confirmedMoods: Object.fromEntries(places.map((place) => [place.id, []])),
    preferences: {
      locationEnabled: true,
      distanceUnit: "miles",
      guidebookOpensOn: "newest",
      guessedMoods: true,
    },
    findFilters: { ...emptyFilters },
    logDraft: freshLogDraft(),
  };
}

function placesReducer(state: PlacesState, action: PlacesAction): PlacesState {
  switch (action.type) {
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
  }
}

const PlacesContext = createContext<PlacesContextValue | null>(null);

export function PlacesProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(
    placesReducer,
    undefined,
    createInitialState,
  );

  const value = useMemo<PlacesContextValue>(() => {
    const placesById = new Map(state.places.map((place) => [place.id, place]));
    const visitsByPlace = new Map<string, Visit[]>();

    state.visits.forEach((visit) => {
      visitsByPlace.set(visit.placeId, [
        ...(visitsByPlace.get(visit.placeId) ?? []),
        visit,
      ]);
    });

    return {
      state,
      dispatch,
      placeById: (id) => (id ? placesById.get(id) : undefined),
      visitsForPlace: (placeId) => visitsByPlace.get(placeId) ?? [],
    };
  }, [state]);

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

export function isOpenNow(place: Place): boolean | null {
  if (!place.hours) return null;

  const [open, close] = place.hours;
  const time = data.now.time;
  const adjustedClose = close < open ? close + 24 : close;
  const adjustedTime = adjustedClose > 24 && time < open ? time + 24 : time;

  return adjustedTime >= open && adjustedTime < adjustedClose;
}
