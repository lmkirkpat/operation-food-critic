import { LoaderCircle } from "lucide-react";
import { ROAD_FACTOR, haversineMiles } from "../store/geo";
import type { LookupResult } from "../store/linkMatch";
import { distanceLabel, usePlaces } from "../store/PlacesStore";
import type { Place } from "../store/types";

/**
 * R5: one map result: name, street and town (or "Already in your places"),
 * and its distance from `here`, worked out the way a saved place's is.
 */
export default function LookupRow({
  result,
  saved,
  adding,
  disabled,
  onPick,
}: {
  result: LookupResult;
  saved: Place | undefined;
  adding: boolean;
  disabled: boolean;
  onPick: (result: LookupResult) => void;
}) {
  const { here, state } = usePlaces();
  const miles = here ? haversineMiles(here, result) * ROAD_FACTOR : null;
  return (
    <button
      className="off-map-row lookup-row"
      type="button"
      disabled={disabled}
      onClick={() => onPick(result)}
    >
      <span>
        <strong>{result.name}</strong>
        <small>
          {saved
            ? "Already in your places"
            : [result.street, result.city].filter(Boolean).join(" · ") || "No street listed"}
        </small>
      </span>
      {adding ? (
        <LoaderCircle className="spinner" size={18} aria-label="Adding place" />
      ) : (
        <span className="lookup-miles">{distanceLabel(miles, state.preferences.distanceUnit)}</span>
      )}
    </button>
  );
}
