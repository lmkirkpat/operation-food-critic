import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronRight, Search } from "lucide-react";
import data from "../data/loadPlaces";
import { usePlaces } from "../store/PlacesStore";
import type { Place } from "../store/types";
import BottomSheet from "./BottomSheet";
import SearchEverywhere from "./SearchEverywhere";

/** R2: what each source brings in, in the app's voice. Times kept from the data. */
const sourceBlurbs: Record<string, string> = {
  Instagram:
    "Your saved posts and collections become places and lists. A few hours.",
  Notion:
    "Pages and databases of spots become places, notes and all. A few minutes.",
  "Google Maps":
    "Your starred places and saved lists come straight over. A few minutes.",
  "Apple Notes": "We fish the place names out of your notes.",
  Pinterest: "Boards full of places become lists. A few minutes.",
  Spreadsheet: "Already made a list? Drop it in and it stays a list.",
};

export type OnboardingStage =
  | "welcome"
  | "sources"
  | "pulling"
  | "fuzzy";

function normalized(value: string | null | undefined) {
  return (value ?? "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase();
}

function MatchSearchSheet({
  onClose,
  onPick,
}: {
  onClose: () => void;
  /** isNew: just added from Search everywhere, so the check can move on. */
  onPick: (placeId: string, isNew: boolean) => void;
}) {
  const { state } = usePlaces();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const matches = query.trim()
    ? state.places.filter((place) =>
        [place.name, place.cuisine, place.city, place.note].some((value) =>
          normalized(value).includes(normalized(query.trim())),
        ),
      )
    : [];

  return (
    <BottomSheet title="Pick another place" onClose={onClose}>
      <label className="sheet-search-field onboarding-search">
        <Search size={17} aria-hidden="true" />
        <span className="sr-only">Search imported places</span>
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search my places"
        />
      </label>
      <div className="match-search-results">
        {matches.map((place) => (
          <button
            type="button"
            key={place.id}
            onClick={() => onPick(place.id, false)}
          >
            <span>
              <strong>{place.name}</strong>
              <small>
                {[place.cuisine, place.city].filter(Boolean).join(" · ")}
              </small>
            </span>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        ))}
      </div>
      <SearchEverywhere
        query={query}
        className="search-everywhere-sheet-row"
        onAdded={(place) => onPick(place.id, true)}
        onExisting={(place) => onPick(place.id, false)}
      />
    </BottomSheet>
  );
}

function FuzzyChecks({ onFinish }: { onFinish: () => void }) {
  const { state, placeById } = usePlaces();
  const checks = state.fuzzyChecks;
  const [index, setIndex] = useState(0);
  const [matches, setMatches] = useState<Record<number, string>>({});
  const [showSearch, setShowSearch] = useState(false);
  const check = checks[index];

  if (!check) {
    return (
      <div className="onboarding-screen onboarding-finish">
        <div className="finish-check">
          <Check size={26} strokeWidth={2.5} aria-hidden="true" />
        </div>
        <h1>{state.places.length} places in. Future you says thanks.</h1>
        <p>We guessed moods for your places. Fix them any time.</p>
        <button className="primary-button" type="button" onClick={onFinish}>
          Take me to my places
        </button>
      </div>
    );
  }

  const matchedPlace =
    placeById(matches[index] ?? check.placeId) ??
    data.places.find((place) => place.id === (matches[index] ?? check.placeId));

  return (
    <div className="onboarding-screen fuzzy-screen">
      <div className="onboarding-step-row">
        <p className="eyebrow">A few to check</p>
          <span className="eyebrow">
            {index + 1} of {checks.length}
          </span>
      </div>
      <h1>
        You saved (in {check.source}) “{check.savedAs}”. Is it this place?
      </h1>

      {matchedPlace && (
        <article className="fuzzy-card">
          <strong>{matchedPlace.name}</strong>
          <span>
            {[matchedPlace.cuisine, matchedPlace.city]
              .filter(Boolean)
              .join(" · ")}
          </span>
          <span>
            Google{" "}
            {matchedPlace.google === null ? "rating unknown" : matchedPlace.google}
          </span>
          <p>{check.why}</p>
        </article>
      )}

      <div className="fuzzy-actions">
        <button
          className="primary-button"
          type="button"
          onClick={() => setIndex((current) => current + 1)}
        >
          Yes, that’s it
        </button>
        <button
          className="secondary-button"
          type="button"
          onClick={() => setShowSearch(true)}
        >
          Pick another
        </button>
        <button
          className="fuzzy-skip"
          type="button"
          onClick={() => setIndex((current) => current + 1)}
        >
          Skip this one
        </button>
      </div>

      {showSearch && (
        <MatchSearchSheet
          onClose={() => setShowSearch(false)}
          onPick={(placeId, isNew) => {
            setMatches((current) => ({ ...current, [index]: placeId }));
            setShowSearch(false);
            // R4: a place just added for this check counts as its match.
            if (isNew) setIndex((current) => current + 1);
          }}
        />
      )}
    </div>
  );
}

export default function Onboarding({
  stage,
  selectedSources,
  progress,
  target,
  onBringSaves,
  onStartEmpty,
  onToggleSource,
  onPull,
  onBackground,
  onFinish,
}: {
  stage: OnboardingStage;
  selectedSources: Set<string>;
  progress: number;
  target: number;
  onBringSaves: () => void;
  onStartEmpty: () => void;
  onToggleSource: (name: string) => void;
  onPull: () => void;
  onBackground: () => void;
  onFinish: () => void;
}) {
  const selected = data.sources.filter((source) =>
    selectedSources.has(source.name),
  );
  const sourceTotals = useMemo(
    () =>
      Object.fromEntries(
        data.sources.map((source) => [
          source.name,
          data.places.filter(
            (place) => place.share !== 1 && place.src.includes(source.name),
          ).length,
        ]),
      ),
    [],
  );

  if (stage === "welcome") {
    return (
      <div className="onboarding-screen welcome-screen">
        <p className="welcome-edition">
          Utah County &amp; Beyond · 1st Edition
        </p>
        <h1>The places you saved</h1>
        <div className="welcome-rule" aria-hidden="true" />
        <p>
          Instagram saves, Notion lists, Maps pins. We’ll round them up so you
          can find them when you’re actually hungry.
        </p>
        <div className="welcome-actions">
          <button
            className="primary-button"
            type="button"
            onClick={onBringSaves}
          >
            Bring my saves in
          </button>
          <button
            className="secondary-button"
            type="button"
            onClick={onStartEmpty}
          >
            Start from scratch
          </button>
        </div>
      </div>
    );
  }

  if (stage === "sources") {
    return (
      <div className="onboarding-screen sources-screen">
        <h1>Where do your saves live?</h1>
        <p className="sources-promise">
          We pull in the places, sort them by mood and distance, and keep your
          notes. Nothing's posted anywhere.
        </p>
        <div className="source-list">
          {data.sources.map((source) => {
            const on = selectedSources.has(source.name);
            return (
              <button
                className="source-row"
                type="button"
                key={source.name}
                onClick={() => onToggleSource(source.name)}
                aria-pressed={on}
              >
                <span>
                  <strong>{source.label ?? source.name}</strong>
                  <small>
                    {sourceBlurbs[source.name] ?? source.blurb}
                  </small>
                </span>
                <span className={`switch ${on ? "on" : "off"}`}>
                  <span />
                </span>
              </button>
            );
          })}
        </div>
        <button className="primary-button" type="button" onClick={onPull}>
          Pull them in
        </button>
      </div>
    );
  }

  if (stage === "pulling") {
    return (
      <div className="onboarding-screen pulling-screen">
        <p className="eyebrow">Pulling them in</p>
        <div className="import-counter">
          <strong>{progress}</strong>
          <span>of {target} places</span>
        </div>
        <div className="import-source-list">
          {selected.map((source) => {
            const total = sourceTotals[source.name] ?? 0;
            const current =
              target === 0 ? 0 : Math.min(total, Math.floor(total * (progress / target)));
            const sourceProgress =
              total === 0 ? 0 : Math.min(100, (current / total) * 100);
            return (
              <div key={source.name}>
                <div className="import-source-copy">
                  <span>{source.label ?? source.name}</span>
                  <strong>
                    {total === 0
                      ? "Nothing there. Fair enough."
                      : current >= total
                        ? `Done · ${total}`
                        : `${current} of ${total}`}
                  </strong>
                </div>
                <div className="import-source-track" aria-hidden="true">
                  <i style={{ width: `${sourceProgress}%` }} />
                </div>
              </div>
            );
          })}
        </div>
        <button
          className="secondary-button"
          type="button"
          onClick={onBackground}
        >
          Keep going in the background
        </button>
      </div>
    );
  }

  return <FuzzyChecks onFinish={onFinish} />;
}
