import { useCallback, useEffect, useRef, useState } from "react";
import { searchPlaces, type PlaceSearch } from "./placeSearch";
import { usePlaces } from "./PlacesStore";

/** Typing settles this long before a search (Photon is built for typeahead). */
export const SEARCH_DEBOUNCE_MS = 300;
/** A search that hasn't answered by now counts as unreachable, so nothing hangs. */
export const SEARCH_TIMEOUT_MS = 10000;
/** Fewer letters than this don't search. */
export const SEARCH_MIN_LETTERS = 2;

export type PlaceSearchState =
  | { status: "idle"; search: null }
  | { status: "loading"; search: null }
  | { status: "done"; search: PlaceSearch }
  | { status: "error"; search: null };

/**
 * R5: restaurants for the typed text, as you type. Waits for a pause, cancels
 * the previous request on every change (so only the latest text's results ever
 * show), and gives up after 10 s. The first search on mount and `runNow` skip
 * the pause. Distances come from `here` at the moment the search runs.
 */
export function usePlaceSearch(text: string) {
  const { here } = usePlaces();
  const hereRef = useRef(here);
  hereRef.current = here;
  const query = text.trim();
  const [state, setState] = useState<PlaceSearchState>(() =>
    query.length >= SEARCH_MIN_LETTERS
      ? { status: "loading", search: null }
      : { status: "idle", search: null },
  );
  const [nonce, setNonce] = useState(0);
  const ranOnce = useRef(false);
  const lastNonce = useRef(0);

  useEffect(() => {
    if (query.length < SEARCH_MIN_LETTERS) {
      // Only a search open with text from the start skips the pause.
      ranOnce.current = true;
      setState({ status: "idle", search: null });
      return;
    }
    const now = !ranOnce.current || nonce !== lastNonce.current;
    ranOnce.current = true;
    lastNonce.current = nonce;
    setState({ status: "loading", search: null });

    const controller = new AbortController();
    let superseded = false;
    let timeout: number | null = null;
    const start = window.setTimeout(
      () => {
        timeout = window.setTimeout(() => controller.abort(), SEARCH_TIMEOUT_MS);
        searchPlaces(query, hereRef.current, controller.signal)
          .then((search) => {
            if (superseded) return;
            setState({ status: "done", search });
          })
          .catch(() => {
            if (superseded) return;
            setState({ status: "error", search: null });
          })
          .finally(() => {
            if (timeout !== null) window.clearTimeout(timeout);
          });
      },
      now ? 0 : SEARCH_DEBOUNCE_MS,
    );

    return () => {
      superseded = true;
      window.clearTimeout(start);
      if (timeout !== null) window.clearTimeout(timeout);
      controller.abort();
    };
  }, [query, nonce]);

  /** Search the current text now (the sheet's Search button, or a retry). */
  const runNow = useCallback(() => setNonce((value) => value + 1), []);

  return { ...state, query, runNow };
}
