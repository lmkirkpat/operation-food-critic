import { useState } from "react";
import { ChevronRight, LoaderCircle, Search } from "lucide-react";
import type { LookupResult } from "../store/linkMatch";
import { usePickNewPlace } from "../store/usePickNewPlace";
import { usePlaceSearch } from "../store/usePlaceSearch";
import type { Place } from "../store/types";
import BottomSheet from "./BottomSheet";
import LookupRow from "./LookupRow";

/**
 * R3: find a real restaurant and add it, or add it by name when the search
 * comes up empty or can't be reached. With a listId, the new place lands on
 * that list. R4: with an initialQuery the search starts on open, so "Search
 * everywhere" shows results with no second tap. R5: restaurants only, as you
 * type, nearest first (usePlaceSearch); picking works the same as inline
 * (usePickNewPlace).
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
  const [query, setQuery] = useState(initialQuery);
  const lookup = usePlaceSearch(query);
  const { addingKey, busy, savedMatch, pickResult, addByName } =
    usePickNewPlace({ listId, saveOnPick, onAdded, onExisting });

  const typedName = query.trim();
  const addByNameButton = (label: string) => (
    <button
      className="primary-button"
      type="button"
      onClick={() => addByName(typedName)}
      disabled={busy || !typedName}
    >
      {addingKey === "name-only" ? (
        <LoaderCircle className="spinner" size={20} aria-label="Adding place" />
      ) : (
        label
      )}
    </button>
  );

  const rows = (results: LookupResult[]) =>
    results.map((result) => (
      <LookupRow
        key={result.key}
        result={result}
        saved={savedMatch(result)}
        adding={addingKey === result.key}
        disabled={busy}
        onPick={pickResult}
      />
    ));

  const search = lookup.status === "done" ? lookup.search : null;
  const town = search?.town && search.town.results.length > 0 ? search.town : null;
  const total = (search?.named.length ?? 0) + (town?.results.length ?? 0);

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
          lookup.runNow();
        }}
      >
        <label className="sheet-search-field">
          <Search size={17} aria-hidden="true" />
          <span className="sr-only">Restaurant name</span>
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Restaurant name, or a town"
            enterKeyHint="search"
          />
        </label>
        <button
          className="secondary-button find-new-place-search"
          type="submit"
          disabled={!typedName || lookup.status === "loading" || busy}
        >
          {lookup.status === "loading" ? (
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

      {lookup.status === "idle" && (
        <p className="find-new-place-hint">
          Real restaurants, straight off the map. Pick one and it's yours.
        </p>
      )}

      {lookup.status === "loading" && (
        <p className="find-new-place-hint" role="status">
          Looking around the map...
        </p>
      )}

      {lookup.status === "error" && (
        <div className="find-new-place-fallback" role="status">
          <p>Can't reach the map service. Add it by name?</p>
          {addByNameButton(`Add "${typedName}"`)}
        </div>
      )}

      {search && total === 0 && (
        <div className="find-new-place-fallback" role="status">
          <p>No restaurants by that name nearby. Add it anyway?</p>
          {addByNameButton(`Add "${typedName}" anyway`)}
        </div>
      )}

      {search && total > 0 && (
        <div
          className="link-lookup-results"
          aria-label={`Results for ${search.text}`}
        >
          {search.named.length > 0 && town && (
            <p className="eyebrow lookup-group-label">On the map</p>
          )}
          {rows(search.named)}
          {town && (
            <p className="eyebrow lookup-group-label">
              Restaurants in {town.label}
            </p>
          )}
          {town && rows(town.results)}
          <button
            className="off-map-row link-none-row"
            type="button"
            disabled={busy || !typedName}
            onClick={() => addByName(typedName)}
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
