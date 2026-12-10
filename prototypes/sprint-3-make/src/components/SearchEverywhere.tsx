import { useState } from "react";
import { ChevronRight, Search } from "lucide-react";
import type { Place } from "../store/types";
import FindNewPlace from "./FindNewPlace";

/**
 * R4: the one "Search everywhere" row every place search ends with, and the
 * sheet it opens: FindNewPlace, prefilled with the typed text and already
 * looking it up. Each search only says where a pick carries on.
 */
export default function SearchEverywhere({
  query,
  listId,
  saveOnPick,
  className,
  onAdded,
  onExisting,
}: {
  query: string;
  listId?: string;
  saveOnPick?: boolean;
  className?: string;
  /** A new place, added (or, with saveOnPick false, built and not yet saved). */
  onAdded: (place: Place) => void;
  /** A result that's already one of my places. */
  onExisting: (place: Place) => void;
}) {
  const [lookingUp, setLookingUp] = useState<string | null>(null);
  const text = query.trim();
  if (!text && lookingUp === null) return null;

  return (
    <>
      {text && (
        <button
          className={`search-everywhere-row ${className ?? ""}`}
          type="button"
          onClick={() => setLookingUp(text)}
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
