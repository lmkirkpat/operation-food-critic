import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  CakeSlice,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Link,
  Egg,
  Heart,
  List,
  LoaderCircle,
  Map,
  Moon,
  Search,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import { byDistance } from "../store/geo";
import {
  distanceLabel,
  isOpenNow,
  usePlaces,
} from "../store/PlacesStore";
import type { FindFilters, Place } from "../store/types";
import {
  highlightParts,
  searchVisits,
  type VisitMatch,
} from "../store/visitSearch";
import BottomSheet from "./BottomSheet";
import FindMap from "./FindMap";
import EntryRow from "./shared/EntryRow";
import Plate from "./shared/Plate";
import Stamp from "./shared/Stamp";

interface FindScreenProps {
  onOpenProfile: () => void;
  onOpenPlace: (placeId: string) => void;
  onOpenVisit: (visitId: string) => void;
  onSaveFromLink: () => void;
  onBringSaves: () => void;
}

type SheetName = "mood" | "cuisine" | "distance";
type RegionId = NonNullable<FindFilters["region"]>;

const regionNames: Record<RegionId, string> = {
  "utah-county": "Utah County",
  "salt-lake": "Salt Lake",
  farther: "Farther",
};

const utahCountyCities = new Set([
  "Orem",
  "Provo",
  "Pleasant Grove",
  "American Fork",
  "Lehi",
  "Highland",
  "Spanish Fork",
  "Santaquin",
  "Saratoga Springs",
  "Sundance",
]);

const saltLakeCities = new Set([
  "Salt Lake City",
  "South Salt Lake",
  "Murray",
  "Holladay",
  "Cottonwood Heights",
  "Sandy",
  "Draper",
  "Riverton",
  "South Jordan",
  "West Jordan",
  "West Valley City",
]);

const quickMoodIcons: Record<string, typeof Zap> = {
  "Quick bite": Zap,
  Cozy: Coffee,
  "Date night": Heart,
  "Late night": Moon,
  Brunch: Egg,
  "Sweet tooth": CakeSlice,
};

function regionForPlace(place: Place): RegionId {
  const city = place.city?.split(",")[0].trim();
  if (city && utahCountyCities.has(city)) return "utah-county";
  if (city && saltLakeCities.has(city)) return "salt-lake";
  return "farther";
}

function RegionTabs({
  current,
  onToggle,
}: {
  current: FindFilters["region"];
  onToggle: (region: RegionId | null) => void;
}) {
  const phoneFrame = document.querySelector(".phone-frame");
  if (!phoneFrame) return null;

  return createPortal(
    <nav className="region-thumb-tabs" aria-label="Filter by region">
      {(Object.keys(regionNames) as RegionId[]).map((region) => {
        const active = current === region;
        return (
          <button
            key={region}
            className={`region-thumb-tab region-thumb-tab--${region} ${
              active ? "active" : ""
            }`}
            type="button"
            onClick={() => onToggle(active ? null : region)}
            aria-pressed={active}
          >
            {regionNames[region]}
          </button>
        );
      })}
    </nav>,
    phoneFrame,
  );
}

/** A static pin pattern for Find's map card: no tiles, nothing to load. */
function MapCardArt() {
  const pins = [
    [22, 20],
    [48, 34],
    [34, 52],
    [66, 18],
    [72, 50],
  ];
  return (
    <svg
      className="find-map-card-art"
      viewBox="0 0 92 72"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="92" height="72" rx="10" className="map-art-ground" />
      <path d="M-4 44 C 20 36, 40 58, 96 40" className="map-art-road" />
      <path d="M30 -4 C 36 24, 24 46, 40 76" className="map-art-road" />
      {pins.map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <path
            d="M0 0 C -5 -6 -6 -9 -6 -11 A 6 6 0 1 1 6 -11 C 6 -9 5 -6 0 0 Z"
            className="map-art-pin"
          />
          <circle cy="-11" r="2.2" className="map-art-pin-dot" />
        </g>
      ))}
    </svg>
  );
}

function normalized(value: string | null | undefined) {
  return (value ?? "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase();
}

function placeMatchesSearch(place: Place, search: string) {
  const needle = normalized(search.trim());
  if (!needle) return true;
  return [place.name, place.cuisine, place.city, place.note].some((value) =>
    normalized(value).includes(needle),
  );
}

function MultiPickSheet({
  title,
  options,
  counts,
  initial,
  onDone,
  onClose,
}: {
  title: string;
  options: string[];
  counts: Record<string, number>;
  initial: string[];
  onDone: (picks: string[]) => void;
  onClose: () => void;
}) {
  const [picks, setPicks] = useState(initial);

  return (
    <BottomSheet
      title={title}
      onClose={onClose}
      footer={
        <>
          <button
            className="secondary-button"
            type="button"
            onClick={() => setPicks([])}
          >
            Clear
          </button>
          <button
            className="primary-button"
            type="button"
            onClick={() => onDone(picks)}
          >
            Done
          </button>
        </>
      }
    >
      {options.map((option) => {
        const picked = picks.includes(option);
        return (
          <button
            key={option}
            className={`sheet-pick-row ${picked ? "picked" : ""}`}
            type="button"
            onClick={() =>
              setPicks((current) =>
                current.includes(option)
                  ? current.filter((pick) => pick !== option)
                  : [...current, option],
              )
            }
            aria-pressed={picked}
          >
            <span>{option}</span>
            <span className="pick-meta">
              {counts[option] ?? 0}
              {picked && <Check size={16} strokeWidth={3} aria-hidden="true" />}
            </span>
          </button>
        );
      })}
    </BottomSheet>
  );
}

const DISH_ROWS_SHOWN = 5;

function shortDate(date: string) {
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("en-GB", { month: "short", day: "numeric" });
}

function VisitMatchRow({
  match,
  search,
  onOpen,
}: {
  match: VisitMatch;
  search: string;
  onOpen: () => void;
}) {
  const { state } = usePlaces();
  const { visit, place } = match;
  const verdict =
    match.kind === "dish" && match.dish.verdict
      ? state.verdicts.find((option) => option.id === match.dish.verdict)
      : undefined;

  return (
    <button className="visit-match-row" type="button" onClick={onOpen}>
      <span className="visit-match-copy">
        {match.kind === "dish" ? (
          <>
            <strong>
              {match.dish.name}
              {verdict && (
                <>
                  {" · "}
                  <span className={verdict.id === "loved" ? "loved" : ""}>
                    {verdict.label.toLocaleLowerCase()}
                  </span>
                </>
              )}
            </strong>
            <span className="visit-match-meta">
              {place.name} · {shortDate(visit.date)}
            </span>
          </>
        ) : (
          <>
            <strong>{place.name}</strong>
            <span className="visit-match-note">
              {highlightParts(visit.note, search).map((part, index) =>
                part.hit ? (
                  <b key={index}>{part.text}</b>
                ) : (
                  <span key={index}>{part.text}</span>
                ),
              )}
            </span>
            <span className="visit-match-meta">{shortDate(visit.date)}</span>
          </>
        )}
      </span>
      {visit.rating !== null && <Stamp rating={visit.rating} size="s" />}
    </button>
  );
}

function ResultsView({
  onBack,
  onOpenPlace,
  onOpenVisit,
}: {
  onBack: () => void;
  onOpenPlace: (placeId: string) => void;
  onOpenVisit: (visitId: string) => void;
}) {
  const { state, dispatch, clockTick, milesTo, placeById } = usePlaces();
  const [showAllMatches, setShowAllMatches] = useState(false);
  const [sheet, setSheet] = useState<SheetName | null>(null);
  const [searchEverywhere, setSearchEverywhere] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const filters = state.findFilters;
  const visitedIds = useMemo(
    () => new Set(state.visits.map((visit) => visit.placeId)),
    [state.visits],
  );

  const setFilters = (next: Partial<FindFilters>) => {
    dispatch({ type: "setFindFilters", filters: next });
  };

  const results = useMemo(
    () =>
      state.places
        .filter((place) => {
          if (!placeMatchesSearch(place, filters.search)) return false;
          if (
            filters.moods.length > 0 &&
            !filters.moods.some((mood) =>
              (state.keptMoods[place.id] ?? []).includes(mood),
            )
          ) {
            return false;
          }
          if (
            filters.cuisines.length > 0 &&
            !filters.cuisines.some(
              (cuisine) =>
                place.cuisine === cuisine || place.groups.includes(cuisine),
            )
          ) {
            return false;
          }
          if (filters.maxDistance !== null) {
            const miles = milesTo(place);
            if (miles === null || miles >= filters.maxDistance) return false;
          }
          if (filters.openNow && isOpenNow(place) !== true) return false;
          if (filters.notBeenYet && visitedIds.has(place.id)) return false;
          if (
            filters.region &&
            regionForPlace(place) !== filters.region
          ) {
            return false;
          }
          return true;
        })
        .sort(byDistance(milesTo)),
    // clockTick: Open now is re-checked each minute in Real mode.
    [clockTick, filters, milesTo, state.keptMoods, state.places, visitedIds],
  );

  const visitMatches = useMemo(
    () => searchVisits(state.visits, placeById, filters.search),
    [filters.search, placeById, state.visits],
  );
  useEffect(() => setShowAllMatches(false), [filters.search]);
  const shownMatches = showAllMatches
    ? visitMatches
    : visitMatches.slice(0, DISH_ROWS_SHOWN);

  const moodCounts = useMemo(
    () =>
      Object.fromEntries(
        state.moods.map((mood) => [
          mood,
          state.places.filter((place) =>
            (state.keptMoods[place.id] ?? []).includes(mood),
          ).length,
        ]),
      ),
    [state.keptMoods, state.moods, state.places],
  );

  const cuisineCounts = useMemo(
    () =>
      Object.fromEntries(
        state.cuisineGroups.map((cuisine) => [
          cuisine,
          state.places.filter(
            (place) =>
              place.cuisine === cuisine || place.groups.includes(cuisine),
          ).length,
        ]),
      ),
    [state.cuisineGroups, state.places],
  );

  const moodLabel =
    filters.moods.length === 0
      ? "Mood"
      : filters.moods.length === 1
        ? filters.moods[0]
        : `${filters.moods.length} moods`;
  const cuisineLabel =
    filters.cuisines.length === 0
      ? "Cuisine"
      : filters.cuisines.length === 1
        ? filters.cuisines[0]
        : `${filters.cuisines.length} cuisines`;
  const filterDistanceLabel = (miles: number) =>
    state.preferences.distanceUnit === "km"
      ? `Under ${Math.round(miles * 1.609)} km`
      : `Under ${miles} mi`;
  const distanceLabelText =
    filters.maxDistance === null
      ? "Distance"
      : filterDistanceLabel(filters.maxDistance);

  const addOwnPlace = () => {
    const name = filters.search.trim();
    if (!name || isAdding) return;
    setIsAdding(true);
    window.setTimeout(() => {
      const place: Place = {
        id: `my-spot-${Date.now()}`,
        name,
        cuisine: "My own spot",
        groups: [],
        city: "Somewhere",
        address: "",
        src: [],
        from: "Added by me",
        lists: [],
        google: null,
        lat: null,
        lng: null,
        mi: null,
        moods: [],
        hours: null,
      };
      dispatch({ type: "addPlace", place });
      setIsAdding(false);
      onOpenPlace(place.id);
    }, 600);
  };

  const backToFind = () => {
    dispatch({ type: "resetFindFilters" });
    onBack();
  };

  return (
    <div className="results-screen">
      <RegionTabs
        current={filters.region}
        onToggle={(region) => setFilters({ region })}
      />
      <div className="results-content-rail">
      <header className="results-sticky">
        <Plate
          line="Operation Food Critic"
          title="Results"
          back={
            <button
              className="plate-back-button"
              type="button"
              onClick={backToFind}
            >
              <ChevronLeft size={20} strokeWidth={2.25} />
              Back
            </button>
          }
          action={
            <div className="results-plate-actions">
              <div className="compact-view-toggle" aria-label="Results view">
                {(["list", "map"] as const).map((view) => {
                  const picked = filters.view === view;
                  const Icon = view === "list" ? List : Map;
                  return (
                    <button
                      key={view}
                      className={picked ? "picked" : ""}
                      type="button"
                      onClick={() => setFilters({ view })}
                      aria-pressed={picked}
                    >
                      <Icon size={17} aria-hidden="true" />
                      <span>{view === "list" ? "List" : "Map"}</span>
                      {picked && (
                        <Check size={14} strokeWidth={3} aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          }
        />

        <div className="filter-chip-scroll">
          {filters.region && (
            <button
              className="result-filter-chip active"
              type="button"
              onClick={() => setFilters({ region: null })}
              aria-label={`Clear ${regionNames[filters.region]} region`}
            >
              <Check size={14} strokeWidth={3} aria-hidden="true" />
              {regionNames[filters.region]}
              <X size={14} strokeWidth={2.5} aria-hidden="true" />
            </button>
          )}
          <button
            className={`result-filter-chip ${filters.moods.length ? "active" : ""}`}
            type="button"
            onClick={() => setSheet("mood")}
          >
            {filters.moods.length > 0 && (
              <Check size={14} strokeWidth={3} aria-hidden="true" />
            )}
            {moodLabel}
            <ChevronDown size={14} aria-hidden="true" />
          </button>
          <button
            className={`result-filter-chip ${filters.cuisines.length ? "active" : ""}`}
            type="button"
            onClick={() => setSheet("cuisine")}
          >
            {filters.cuisines.length > 0 && (
              <Check size={14} strokeWidth={3} aria-hidden="true" />
            )}
            {cuisineLabel}
            <ChevronDown size={14} aria-hidden="true" />
          </button>
          <button
            className={`result-filter-chip ${filters.openNow ? "active" : ""}`}
            type="button"
            onClick={() => setFilters({ openNow: !filters.openNow })}
            aria-pressed={filters.openNow}
          >
            {filters.openNow && (
              <Check size={14} strokeWidth={3} aria-hidden="true" />
            )}
            Open now
          </button>
          <button
            className={`result-filter-chip ${filters.notBeenYet ? "active" : ""}`}
            type="button"
            onClick={() => setFilters({ notBeenYet: !filters.notBeenYet })}
            aria-pressed={filters.notBeenYet}
          >
            {filters.notBeenYet && (
              <Check size={14} strokeWidth={3} aria-hidden="true" />
            )}
            Not been yet
          </button>
          <button
            className={`result-filter-chip ${filters.maxDistance !== null ? "active" : ""}`}
            type="button"
            onClick={() => setSheet("distance")}
          >
            {filters.maxDistance !== null && (
              <Check size={14} strokeWidth={3} aria-hidden="true" />
            )}
            {distanceLabelText}
            <ChevronDown size={14} aria-hidden="true" />
          </button>
        </div>
      </header>

      <main className="results-body">
        {filters.view === "map" ? (
          <FindMap places={results} onOpenPlace={onOpenPlace} />
        ) : (
          <>
            {visitMatches.length > 0 && !searchEverywhere && (
              <section className="visit-match-section">
                <p className="eyebrow">Dishes and notes</p>
                <div className="results-list">
                  {shownMatches.map((match) => (
                    <VisitMatchRow
                      key={match.key}
                      match={match}
                      search={filters.search}
                      onOpen={() => onOpenVisit(match.visit.id)}
                    />
                  ))}
                </div>
                {!showAllMatches && visitMatches.length > DISH_ROWS_SHOWN && (
                  <button
                    className="show-all-matches"
                    type="button"
                    onClick={() => setShowAllMatches(true)}
                  >
                    Show all {visitMatches.length}
                  </button>
                )}
              </section>
            )}
            {visitMatches.length > 0 && !searchEverywhere && (
              <p className="eyebrow visit-match-places-label">Places</p>
            )}
            <p className="result-count eyebrow">
              {results.length} of {state.places.length} places, nearest first
            </p>
            {results.length === 0 &&
            visitMatches.length > 0 &&
            !searchEverywhere ? (
              <div className="results-list">
                {filters.search.trim() && (
                  <button
                    className="search-everywhere-row"
                    type="button"
                    onClick={() => setSearchEverywhere(true)}
                  >
                    <span>
                      <Search size={18} aria-hidden="true" />
                      Search everywhere
                    </span>
                    <ChevronRight size={18} aria-hidden="true" />
                  </button>
                )}
              </div>
            ) : results.length === 0 && !searchEverywhere ? (
              <div className="no-results">
                <strong>Nothing matches. Loosen a filter?</strong>
                <button
                  className="secondary-button"
                  type="button"
                  onClick={() => dispatch({ type: "resetFindFilters" })}
                >
                  Clear filters
                </button>
                {filters.search.trim() && (
                  <button
                    className="search-everywhere-row"
                    type="button"
                    onClick={() => setSearchEverywhere(true)}
                  >
                    <span>
                      <Search size={18} aria-hidden="true" />
                      Search everywhere
                    </span>
                    <ChevronRight size={18} aria-hidden="true" />
                  </button>
                )}
              </div>
            ) : searchEverywhere ? (
              <div className="everywhere-empty">
                <p>Not in your places yet.</p>
                <button
                  className="primary-button"
                  type="button"
                  onClick={addOwnPlace}
                  disabled={isAdding || !filters.search.trim()}
                >
                  {isAdding ? (
                    <LoaderCircle
                      className="spinner"
                      size={20}
                      aria-label="Adding place"
                    />
                  ) : (
                    `Add "${filters.search.trim()}" as my own spot`
                  )}
                </button>
              </div>
            ) : (
              <div className="results-list">
                {results.map((place) => (
                  <EntryRow
                    key={place.id}
                    place={place}
                    onOpen={onOpenPlace}
                  />
                ))}
                {filters.search.trim() && (
                  <button
                    className="search-everywhere-row"
                    type="button"
                    onClick={() => setSearchEverywhere(true)}
                  >
                    <span>
                      <Search size={18} aria-hidden="true" />
                      Search everywhere
                    </span>
                    <ChevronRight size={18} aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </main>
      </div>

      {sheet === "mood" && (
        <MultiPickSheet
          title="Pick a mood"
          options={state.moods}
          counts={moodCounts}
          initial={filters.moods}
          onClose={() => setSheet(null)}
          onDone={(moods) => {
            setFilters({ moods });
            setSheet(null);
          }}
        />
      )}
      {sheet === "cuisine" && (
        <MultiPickSheet
          title="Pick cuisines"
          options={state.cuisineGroups}
          counts={cuisineCounts}
          initial={filters.cuisines}
          onClose={() => setSheet(null)}
          onDone={(cuisines) => {
            setFilters({ cuisines });
            setSheet(null);
          }}
        />
      )}
      {sheet === "distance" && (
        <BottomSheet title="How far?" onClose={() => setSheet(null)}>
          {[
            { label: "Any", value: null },
            { label: filterDistanceLabel(5), value: 5 },
            { label: filterDistanceLabel(15), value: 15 },
            { label: filterDistanceLabel(30), value: 30 },
          ].map((option) => {
            const picked = filters.maxDistance === option.value;
            return (
              <button
                key={option.label}
                className={`sheet-pick-row ${picked ? "picked" : ""}`}
                type="button"
                onClick={() => {
                  setFilters({ maxDistance: option.value });
                  setSheet(null);
                }}
                aria-pressed={picked}
              >
                <span>{option.label}</span>
                {picked && (
                  <Check size={16} strokeWidth={3} aria-hidden="true" />
                )}
              </button>
            );
          })}
        </BottomSheet>
      )}
    </div>
  );
}

export default function FindScreen({
  onOpenProfile,
  onOpenPlace,
  onOpenVisit,
  onSaveFromLink,
  onBringSaves,
}: FindScreenProps) {
  const { state, dispatch, placeById, milesTo, mode, requestLocation, locationOff } =
    usePlaces();
  const filters = state.findFilters;
  const [showEmptyAdd, setShowEmptyAdd] = useState(false);
  const [emptyPlaceName, setEmptyPlaceName] = useState("");
  const [isAddingEmptyPlace, setIsAddingEmptyPlace] = useState(false);
  const showResults =
    filters.search.trim().length > 0 ||
    filters.moods.length > 0 ||
    filters.cuisines.length > 0 ||
    filters.maxDistance !== null ||
    filters.openNow ||
    filters.notBeenYet ||
    filters.region !== null ||
    filters.view === "map";

  const recentPlaces = state.recentlySaved
    .map((placeId) => placeById(placeId))
    .filter((place): place is Place => Boolean(place));
  const nearestPlaces = useMemo(
    () => [...state.places].sort(byDistance(milesTo)),
    [milesTo, state.places],
  );

  // Real only: NEAREST needs a position, so this is where location is first asked for.
  useEffect(() => {
    if (mode === "real" && state.places.length > 0) requestLocation();
  }, [mode, requestLocation, state.places.length]);

  if (state.places.length === 0) {
    const addEmptyPlace = () => {
      const name = emptyPlaceName.trim();
      if (!name || isAddingEmptyPlace) return;
      setIsAddingEmptyPlace(true);
      window.setTimeout(() => {
        const place: Place = {
          id: `my-spot-${Date.now()}`,
          name,
          cuisine: "My own spot",
          groups: [],
          city: "Somewhere",
          address: "",
          src: [],
          from: "Added by me",
          lists: [],
          google: null,
          lat: null,
          lng: null,
          mi: null,
          moods: [],
          hours: null,
        };
        dispatch({ type: "addPlace", place });
        setIsAddingEmptyPlace(false);
        setShowEmptyAdd(false);
        onOpenPlace(place.id);
      }, 600);
    };

    return (
      <div className="screen-content find-screen">
        <Plate
          line="Operation Food Critic"
          title="Find"
          action={
            <button
              className="me-button"
              type="button"
              onClick={onOpenProfile}
              aria-label="Open profile"
            >
              <span>Me</span>
            </button>
          }
        />
        <div className="find-empty">
          <h2>Nothing here yet.</h2>
          <p>Your future favorites are waiting for an invitation.</p>
          <button
            className="primary-button"
            type="button"
            onClick={onBringSaves}
          >
            Bring saves in
          </button>
          <button
            className="secondary-button"
            type="button"
            onClick={() => setShowEmptyAdd(true)}
          >
            Add a place
          </button>
        </div>
        {showEmptyAdd && (
          <BottomSheet
            title="Add a place"
            onClose={() => setShowEmptyAdd(false)}
            footer={
              <button
                className="primary-button sheet-done-button"
                type="button"
                disabled={!emptyPlaceName.trim() || isAddingEmptyPlace}
                onClick={addEmptyPlace}
              >
                {isAddingEmptyPlace ? (
                  <LoaderCircle
                    className="spinner"
                    size={20}
                    aria-label="Adding place"
                  />
                ) : (
                  "Add place"
                )}
              </button>
            }
          >
            <label className="dish-name-field">
              <span>Name</span>
              <input
                autoFocus
                value={emptyPlaceName}
                onChange={(event) => setEmptyPlaceName(event.target.value)}
                placeholder="Somewhere delicious"
              />
            </label>
          </BottomSheet>
        )}
      </div>
    );
  }

  const chooseQuickFilter = (
    filter: Pick<FindFilters, "moods" | "cuisines" | "maxDistance">,
  ) => {
    dispatch({ type: "resetFindFilters" });
    dispatch({
      type: "setFindFilters",
      filters: { ...filter, view: "list" },
    });
  };

  const nearestMiles = nearestPlaces.length
    ? milesTo(nearestPlaces[0])
    : null;
  const placeCount = `${state.places.length} ${
    state.places.length === 1 ? "place" : "places"
  }`;
  const mapCardMeta =
    nearestMiles === null
      ? placeCount
      : `${placeCount}, nearest ${distanceLabel(
          nearestMiles,
          state.preferences.distanceUnit,
        )}`;

  if (showResults) {
    return (
      <ResultsView
        onBack={() => undefined}
        onOpenPlace={onOpenPlace}
        onOpenVisit={onOpenVisit}
      />
    );
  }

  return (
    <div className="screen-content find-screen">
      <RegionTabs
        current={filters.region}
        onToggle={(region) =>
          dispatch({
            type: "setFindFilters",
            filters: { region, view: "list" },
          })
        }
      />
      <Plate
        line="Operation Food Critic"
        title="Find"
        action={
          <button
            className="me-button"
            type="button"
            onClick={onOpenProfile}
            aria-label="Open profile"
          >
            <span>Me</span>
          </button>
        }
      />

      <div className="find-content-rail">
      <label className="search-field">
        <Search size={19} strokeWidth={2} aria-hidden="true" />
        <span className="sr-only">Search saved places</span>
        <input
          type="search"
          value={filters.search}
          onChange={(event) =>
            dispatch({
              type: "setFindFilters",
              filters: { search: event.target.value, view: "list" },
            })
          }
          placeholder={`Search my ${state.places.length} ${
            state.places.length === 1 ? "place" : "places"
          }`}
        />
      </label>

      <button className="save-link-key" type="button" onClick={onSaveFromLink}>
        <Link size={17} strokeWidth={2.25} aria-hidden="true" />
        Save from a link
      </button>

      <div className="view-toggle" aria-label="Results view">
        {(["list", "map"] as const).map((view) => {
          const picked = filters.view === view;
          const Icon = view === "list" ? List : Map;
          return (
            <button
              key={view}
              className={picked ? "picked" : ""}
              type="button"
              onClick={() =>
                dispatch({ type: "setFindFilters", filters: { view } })
              }
              aria-pressed={picked}
            >
              <Icon size={17} aria-hidden="true" />
              <span>{view === "list" ? "List" : "Map"}</span>
              {picked && <Check size={15} strokeWidth={3} aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      {locationOff && (
        <p className="location-off-line">
          Location's off, so distances are from south Orem.
        </p>
      )}

      <button
        className="find-map-card"
        type="button"
        onClick={() => {
          dispatch({ type: "resetFindFilters" });
          dispatch({ type: "setFindFilters", filters: { view: "map" } });
        }}
      >
        <MapCardArt />
        <span className="find-map-card-copy">
          <strong>Your places on a map</strong>
          <span>{mapCardMeta}</span>
        </span>
        <ChevronRight size={20} aria-hidden="true" />
      </button>

      <div className="find-home">
        <section className="quick-section">
          <p className="eyebrow">What do I feel like?</p>
          <div className="chip-row mood-key-row">
            {state.quickMoods.map((mood) => {
              const Icon = quickMoodIcons[mood] ?? Sparkles;
              return (
                <button
                  key={mood}
                  className="filter-chip mood-key"
                  type="button"
                  onClick={() =>
                    chooseQuickFilter({
                      moods: [mood],
                      cuisines: [],
                      maxDistance: null,
                    })
                  }
                >
                  <Icon size={17} strokeWidth={2.25} aria-hidden="true" />
                  {mood}
                </button>
              );
            })}
          </div>
          {state.preferences.guessedMoods && (
            <p className="guess-note">
              <Sparkles size={15} aria-hidden="true" />
              <span>Moods are guessed by the app. Fix them on any place.</span>
            </p>
          )}
        </section>

        <section className="quick-section">
          <p className="eyebrow">Cuisine</p>
          <div className="chip-row">
            {state.quickCuisines.map((cuisine) => (
              <button
                key={cuisine}
                className="filter-chip"
                type="button"
                onClick={() =>
                  chooseQuickFilter({
                    moods: [],
                    cuisines: [cuisine],
                    maxDistance: null,
                  })
                }
              >
                {cuisine}
              </button>
            ))}
          </div>
        </section>

        <section className="quick-section">
          <p className="eyebrow">Distance</p>
          <div className="chip-row">
            <button
              className="filter-chip"
              type="button"
              onClick={() =>
                chooseQuickFilter({
                  moods: [],
                  cuisines: [],
                  maxDistance: 5,
                })
              }
            >
              Near me
            </button>
            <button
              className="filter-chip"
              type="button"
              onClick={() =>
                chooseQuickFilter({
                  moods: [],
                  cuisines: [],
                  maxDistance: 15,
                })
              }
            >
              Under 15 min
            </button>
          </div>
        </section>

        <section className="recent-section">
          <p className="eyebrow">Recently saved</p>
          <div className="recent-grid">
            {recentPlaces.map((place) => (
              <button
                key={place.id}
                className="recent-card"
                type="button"
                onClick={() => onOpenPlace(place.id)}
              >
                <strong>{place.name}</strong>
                <span>{place.cuisine}</span>
                <span>{place.city ?? "Location pending"}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="nearest-section">
          <p className="eyebrow">Nearest</p>
          <div className="nearest-list">
            {nearestPlaces.map((place) => (
              <EntryRow
                key={place.id}
                place={place}
                onOpen={onOpenPlace}
              />
            ))}
          </div>
        </section>
      </div>
      </div>
    </div>
  );
}
