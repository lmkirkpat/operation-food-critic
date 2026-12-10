import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronRight, LoaderCircle, Search } from "lucide-react";
import { haversineMiles } from "../store/geo";
import {
  lookUpPlace,
  normalizeForMatch,
  type LookupResult,
} from "../store/linkMatch";
import { newPlace, type Picked } from "../store/newPlace";
import { usePlaces } from "../store/PlacesStore";
import type { Place } from "../store/types";
import BottomSheet from "./BottomSheet";

/** Typing settles this long before a lookup; lookUpPlace still keeps to one a second. */
const DEBOUNCE_MS = 500;
/** A lookup that hasn't answered by now counts as unreachable, so the sheet never hangs. */
const LOOKUP_TIMEOUT_MS = 10000;
/** A result this close to a saved place of the same name is that place. */
const SAME_PLACE_MILES = 0.15;

type LookupState = "idle" | "loading" | "done" | "error";

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(
      () => reject(new Error("Lookup timed out")),
      ms,
    );
    promise.then(
      (value) => {
        window.clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        window.clearTimeout(timer);
        reject(error);
      },
    );
  });
}

/**
 * R3: find a real restaurant by name on OpenStreetMap and add it, or add it by
 * name when the lookup comes up empty or can't be reached. With a listId, the
 * new place lands on that list. R4: with an initialQuery the lookup starts on
 * open, so "Search everywhere" shows results with no second tap.
 */
export default function FindNewPlace({
  title = "Find a new place",
  initialQuery = "",
  listId,
  saveOnPick = true,
  onClose,
  onAdded,
  onExisting,
}: {
  title?: string;
  initialQuery?: string;
  listId?: string;
  /** False hands back the new place unsaved, for a flow that saves it itself (the share slip). */
  saveOnPick?: boolean;
  onClose: () => void;
  onAdded: (place: Place) => void;
  /** A result that is already saved: open it, or put it on the list. */
  onExisting: (place: Place) => void;
}) {
  const { state, dispatch, positionOf } = usePlaces();
  const [query, setQuery] = useState(initialQuery);
  // Starts as loading when there's text, so the sheet never flashes its idle hint.
  const [lookup, setLookup] = useState<LookupState>(
    initialQuery.trim() ? "loading" : "idle",
  );
  const [results, setResults] = useState<LookupResult[]>([]);
  const [lookedUp, setLookedUp] = useState("");
  const [addingKey, setAddingKey] = useState<string | null>(null);
  const requestRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  const runLookup = useCallback((text: string) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const name = text.trim();
    if (!name) return;
    const request = (requestRef.current += 1);
    setLookup("loading");
    withTimeout(lookUpPlace(name), LOOKUP_TIMEOUT_MS)
      .then((found) => {
        if (request !== requestRef.current) return;
        setResults(found);
        setLookedUp(name);
        setLookup("done");
      })
      .catch(() => {
        if (request !== requestRef.current) return;
        setResults([]);
        setLookedUp(name);
        setLookup("error");
      });
  }, []);

  useEffect(() => {
    if (initialQuery.trim()) runLookup(initialQuery);
    return () => {
      // Closing drops any answer still on its way.
      requestRef.current += 1;
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [initialQuery, runLookup]);

  const changeQuery = (next: string) => {
    setQuery(next);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
    if (next.trim().length < 2) {
      requestRef.current += 1;
      setLookup("idle");
      setResults([]);
      return;
    }
    timerRef.current = window.setTimeout(
      () => runLookup(next),
      DEBOUNCE_MS,
    );
  };

  /** The saved place a result names, so it isn't saved twice. */
  const savedMatch = (result: LookupResult): Place | undefined => {
    const name = normalizeForMatch(result.name);
    return state.places.find((place) => {
      if (normalizeForMatch(place.name) !== name) return false;
      const position = positionOf(place);
      if (!position) return false;
      return (
        haversineMiles(position, { lat: result.lat, lng: result.lng }) <
        SAME_PLACE_MILES
      );
    });
  };

  const add = (key: string, name: string, picked: Picked) => {
    if (addingKey !== null || !name.trim()) return;
    setAddingKey(key);
    window.setTimeout(() => {
      const place = newPlace(name.trim(), picked, {
        src: [],
        from: "Added by me",
        moods: [],
        lists: listId ? [listId] : [],
      });
      if (!saveOnPick) {
        onAdded(place);
        return;
      }
      dispatch({
        type: "saveSharedPlace",
        place,
        listIds: place.lists,
        note: "",
        from: "Added by me",
      });
      onAdded(place);
    }, 450);
  };

  const busy = addingKey !== null;
  const typedName = query.trim();
  const addByName = (label: string) => (
    <button
      className="primary-button"
      type="button"
      onClick={() => add("name-only", typedName, { kind: "name-only" })}
      disabled={busy || !typedName}
    >
      {addingKey === "name-only" ? (
        <LoaderCircle className="spinner" size={20} aria-label="Adding place" />
      ) : (
        label
      )}
    </button>
  );

  return (
    <BottomSheet
      title={title}
      className="find-new-place-sheet"
      onClose={onClose}
    >
      <form
        className="find-new-place-form"
        onSubmit={(event) => {
          event.preventDefault();
          runLookup(query);
        }}
      >
        <label className="sheet-search-field">
          <Search size={17} aria-hidden="true" />
          <span className="sr-only">Restaurant name</span>
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(event) => changeQuery(event.target.value)}
            placeholder="Restaurant name, and a city helps"
            enterKeyHint="search"
          />
        </label>
        <button
          className="secondary-button find-new-place-search"
          type="submit"
          disabled={!typedName || lookup === "loading" || busy}
        >
          {lookup === "loading" ? (
            <LoaderCircle
              className="spinner"
              size={20}
              aria-label="Looking it up"
            />
          ) : (
            "Search"
          )}
        </button>
      </form>

      {lookup === "idle" && (
        <p className="find-new-place-hint">
          Real restaurants, straight off the map. Pick one and it's yours.
        </p>
      )}

      {lookup === "loading" && (
        <p className="find-new-place-hint" role="status">
          Looking around the map...
        </p>
      )}

      {lookup === "error" && (
        <div className="find-new-place-fallback" role="status">
          <p>Can't reach the map service. Add it by name?</p>
          {addByName(`Add "${typedName}"`)}
        </div>
      )}

      {lookup === "done" && results.length === 0 && (
        <div className="find-new-place-fallback" role="status">
          <p>Nothing by that name nearby. Add it anyway?</p>
          {addByName(`Add "${typedName}" anyway`)}
        </div>
      )}

      {lookup === "done" && results.length > 0 && (
        <div className="link-lookup-results" aria-label={`Results for ${lookedUp}`}>
          {results.map((result) => {
            const saved = savedMatch(result);
            return (
              <button
                key={result.key}
                className="off-map-row"
                type="button"
                disabled={busy}
                onClick={() =>
                  saved
                    ? onExisting(saved)
                    : add(result.key, result.name, {
                        kind: "lookup",
                        result,
                      })
                }
              >
                <span>
                  <strong>{result.name}</strong>
                  <small>
                    {saved
                      ? "Already in your places"
                      : [result.street, result.city]
                          .filter(Boolean)
                          .join(" · ") || "No street listed"}
                  </small>
                </span>
                {addingKey === result.key ? (
                  <LoaderCircle
                    className="spinner"
                    size={18}
                    aria-label="Adding place"
                  />
                ) : (
                  <ChevronRight size={18} aria-hidden="true" />
                )}
              </button>
            );
          })}
          <button
            className="off-map-row link-none-row"
            type="button"
            disabled={busy || !typedName}
            onClick={() => add("name-only", typedName, { kind: "name-only" })}
          >
            <span>
              <strong>None of these</strong>
              <small>Add "{typedName}" as my own spot</small>
            </span>
            {addingKey === "name-only" ? (
              <LoaderCircle
                className="spinner"
                size={18}
                aria-label="Adding place"
              />
            ) : (
              <ChevronRight size={18} aria-hidden="true" />
            )}
          </button>
        </div>
      )}
    </BottomSheet>
  );
}
