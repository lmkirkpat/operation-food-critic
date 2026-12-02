import { distanceLabel, usePlaces } from "../../store/PlacesStore";
import type { Place } from "../../store/types";
import EntryNumber from "./EntryNumber";
import Stamp from "./Stamp";

export default function EntryRow({
  place,
  onOpen,
}: {
  place: Place;
  onOpen: (placeId: string) => void;
}) {
  const { state, visitsForPlace, milesTo } = usePlaces();
  const latestVisit = [...visitsForPlace(place.id)].sort((first, second) =>
    second.date.localeCompare(first.date),
  )[0];
  const closed = place.status === "closed";

  return (
    <button
      className={`entry-row ${closed ? "closed" : ""}`}
      type="button"
      onClick={() => onOpen(place.id)}
    >
      <EntryNumber place={place} />
      <span className="entry-row-main">
        <strong>{place.name}</strong>
        <span>
          {[place.cuisine, place.city].filter(Boolean).join(" · ")}
        </span>
        <span>{closed ? "Temporarily closed" : place.note || "\u00a0"}</span>
      </span>
      <span className="entry-row-side">
        <span>
          {distanceLabel(milesTo(place), state.preferences.distanceUnit)}
        </span>
        {latestVisit?.rating !== null &&
          latestVisit?.rating !== undefined && (
            <Stamp rating={latestVisit.rating} size="s" />
          )}
      </span>
    </button>
  );
}
