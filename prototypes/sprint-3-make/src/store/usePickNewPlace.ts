import { useRef, useState } from "react";
import { haversineMiles } from "./geo";
import { normalizeForMatch, type LookupResult } from "./linkMatch";
import { newPlace, type Picked } from "./newPlace";
import { usePlaces } from "./PlacesStore";
import type { Place } from "./types";

/** A result this close to a saved place of the same name is that place. */
const SAME_PLACE_MILES = 0.15;
/** Long enough to see the spinner, short enough not to wait on it. */
const ADD_DELAY_MS = 450;

/**
 * What picking a looked-up place does, wherever it's picked: the inline live
 * results (SearchEverywhere) and the FindNewPlace sheet share this, so the two
 * can't drift. A saved match goes to onExisting; anything else becomes a new
 * place (on listId's list, saved unless saveOnPick is false) and goes to onAdded.
 */
export function usePickNewPlace({
  listId,
  saveOnPick = true,
  onAdded,
  onExisting,
}: {
  listId?: string;
  saveOnPick?: boolean;
  onAdded: (place: Place) => void;
  onExisting: (place: Place) => void;
}) {
  const { state, dispatch, positionOf } = usePlaces();
  const [addingKey, setAddingKey] = useState<string | null>(null);
  // A ref as well as state, so two taps in one frame can't both get through.
  const addingRef = useRef(false);

  /** The saved place a result names, so it isn't saved twice. */
  const savedMatch = (result: LookupResult): Place | undefined => {
    const name = normalizeForMatch(result.name);
    return state.places.find((place) => {
      if (normalizeForMatch(place.name) !== name) return false;
      const position = positionOf(place);
      if (!position) return false;
      return haversineMiles(position, result) < SAME_PLACE_MILES;
    });
  };

  const add = (key: string, name: string, picked: Picked) => {
    if (addingRef.current || !name.trim()) return;
    addingRef.current = true;
    setAddingKey(key);
    window.setTimeout(() => {
      const place = newPlace(name.trim(), picked, {
        src: [],
        from: "Added by me",
        moods: [],
        lists: listId ? [listId] : [],
      });
      if (saveOnPick) {
        dispatch({
          type: "saveSharedPlace",
          place,
          listIds: place.lists,
          note: "",
          from: "Added by me",
        });
      }
      addingRef.current = false;
      setAddingKey(null);
      onAdded(place);
    }, ADD_DELAY_MS);
  };

  const pickResult = (result: LookupResult) => {
    if (addingRef.current) return;
    const saved = savedMatch(result);
    if (saved) onExisting(saved);
    else add(result.key, result.name, { kind: "lookup", result });
  };

  const addByName = (name: string) => add("name-only", name, { kind: "name-only" });

  return { addingKey, busy: addingKey !== null, savedMatch, pickResult, addByName };
}
