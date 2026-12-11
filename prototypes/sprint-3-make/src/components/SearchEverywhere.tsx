import { useState } from "react";
import { ChevronRight, LoaderCircle, Plus, Search } from "lucide-react";
import { allResults } from "../store/placeSearch";
import type { Place } from "../store/types";
import { usePickNewPlace } from "../store/usePickNewPlace";
import { SEARCH_MIN_LETTERS, usePlaceSearch } from "../store/usePlaceSearch";
import FindNewPlace from "./FindNewPlace";
import LookupRow from "./LookupRow";

/** Live results shown under a search's saved matches; the sheet has the rest. */
const INLINE_RESULTS = 5;

/**
 * R4: the one "Search everywhere" block every place search ends with, and the
 * sheet it opens: FindNewPlace, prefilled with the typed text and already
 * searching. Each search only says where a pick carries on.
 *
 * R5: under the saved matches, up to 5 restaurants from the map show as you
 * type, nearest first. Picking one does what picking it in the sheet does
 * (usePickNewPlace). "See all" opens the sheet; with nothing found, or no
 * connection, "Add it by name" is right there.
 */
export default function SearchEverywhere({
  query,
  listId,
  saveOnPick,
  className,
  maxResults = INLINE_RESULTS,
  onAdded,
  onExisting,
}: {
  query: string;
  listId?: string;
  saveOnPick?: boolean;
  className?: string;
  /** How many live results show inline before "See all" (the map view keeps it short). */
  maxResults?: number;
  /** A new place, added (or, with saveOnPick false, built and not yet saved). */
  onAdded: (place: Place) => void;
  /** A result that's already one of my places. */
  onExisting: (place: Place) => void;
}) {
  const [lookingUp, setLookingUp] = useState<string | null>(null);
  const text = query.trim();
  const live = usePlaceSearch(text);
  const { addingKey, busy, savedMatch, pickResult, addByName } = usePickNewPlace({
    listId,
    saveOnPick,
    onAdded,
    onExisting,
  });
  if (!text && lookingUp === null) return null;

  const openSheet = () => setLookingUp(text);
  const search = live.status === "done" ? live.search : null;
  const results = search ? allResults(search) : [];
  const shown = results.slice(0, maxResults);
  const firstTownIndex = search ? search.named.length : -1;

  const addByNameRow = (line: string) => (
    <button
      className="search-everywhere-row live-add-row"
      type="button"
      disabled={busy}
      onClick={() => addByName(text)}
    >
      <span>
        <Plus size={18} aria-hidden="true" />
        <span className="search-everywhere-copy">
          <strong>Add "{text}" by name</strong>
          <small>{line}</small>
        </span>
      </span>
      {addingKey === "name-only" ? (
        <LoaderCircle className="spinner" size={18} aria-label="Adding place" />
      ) : (
        <ChevronRight size={18} aria-hidden="true" />
      )}
    </button>
  );

  return (
    <>
      {text.length > 0 && text.length < SEARCH_MIN_LETTERS && (
        <button
          className={`search-everywhere-row ${className ?? ""}`}
          type="button"
          onClick={openSheet}
        >
          <span>
            <Search size={18} aria-hidden="true" />
            <span className="search-everywhere-copy">
              <strong>Search everywhere</strong>
              <small>Look up "{text}" on the map</small>
            </span>
          </span>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      )}

      {text.length >= SEARCH_MIN_LETTERS && (
        <div className={`live-results ${className ?? ""}`} aria-live="polite">
          {live.status === "loading" && (
            <p className="live-results-status" role="status">
              <LoaderCircle className="spinner" size={14} aria-hidden="true" />
              Looking…
            </p>
          )}

          {live.status === "error" && addByNameRow("Can't reach the map right now")}

          {search && results.length === 0 && addByNameRow("No restaurants by that name on the map")}

          {search && results.length > 0 && (
            <>
              {shown.map((result, index) => (
                <div key={result.key} className="live-result">
                  {index === 0 && firstTownIndex > 0 && search.town && (
                    <p className="eyebrow lookup-group-label">On the map</p>
                  )}
                  {index === firstTownIndex && search.town && (
                    <p className="eyebrow lookup-group-label">Restaurants in {search.town.label}</p>
                  )}
                  <LookupRow
                    result={result}
                    saved={savedMatch(result)}
                    adding={addingKey === result.key}
                    disabled={busy}
                    onPick={pickResult}
                  />
                </div>
              ))}
              {results.length > shown.length ? (
                <button
                  className="search-everywhere-row"
                  type="button"
                  disabled={busy}
                  onClick={openSheet}
                >
                  <span>
                    <Search size={18} aria-hidden="true" />
                    <span className="search-everywhere-copy">
                      <strong>See all {results.length}</strong>
                      <small>Every match for "{text}", nearest first</small>
                    </span>
                  </span>
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              ) : (
                addByNameRow("None of these? Make it my own spot")
              )}
            </>
          )}
        </div>
      )}

      {lookingUp !== null && (
        <FindNewPlace
          initialQuery={lookingUp}
          listId={listId}
          saveOnPick={saveOnPick}
          onClose={() => setLookingUp(null)}
          onAdded={(place) => {
            setLookingUp(null);
            onAdded(place);
          }}
          onExisting={(place) => {
            setLookingUp(null);
            onExisting(place);
          }}
        />
      )}
    </>
  );
}
