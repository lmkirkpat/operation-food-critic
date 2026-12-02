import { Check, ChevronRight, Sparkles } from "lucide-react";
import { distanceLabel, usePlaces } from "../store/PlacesStore";
import type { Place } from "../store/types";
import BottomSheet from "./BottomSheet";

/** The pin preview card, shared by the drawn map and the street map. */
export function MapPreviewCard({
  place,
  placement,
  onOpenPlace,
}: {
  place: Place;
  placement: "top" | "bottom";
  onOpenPlace: (placeId: string) => void;
}) {
  const { state, milesTo } = usePlaces();
  const selectedMoods = (state.keptMoods[place.id] ?? []).slice(0, 2);

  return (
    <article
      className={`map-preview-card ${placement}`}
      onClick={(event) => event.stopPropagation()}
    >
      <div className="map-preview-copy">
        <strong>{place.name}</strong>
        <span>
          {[place.cuisine, distanceLabel(milesTo(place), state.preferences.distanceUnit)].join(
            " · ",
          )}
        </span>
        <p>{place.note || "Saved on instinct. Honestly, fair."}</p>
        {selectedMoods.length > 0 && (
          <div className="map-preview-moods">
            {selectedMoods.map((mood) => {
              const confirmed = (state.confirmedMoods[place.id] ?? []).includes(mood);
              return (
                <span className={confirmed ? "kept" : "guessed"} key={mood}>
                  {!confirmed && <Sparkles size={11} aria-label="Guessed mood" />}
                  {confirmed && <Check size={11} strokeWidth={3} aria-hidden="true" />}
                  {mood}
                </span>
              );
            })}
          </div>
        )}
      </div>
      <button className="primary-button" type="button" onClick={() => onOpenPlace(place.id)}>
        Open
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </article>
  );
}

/** The "N off the map" sheet, shared by both maps. */
export function OffMapSheet({
  places,
  onClose,
  onOpenPlace,
}: {
  places: Place[];
  onClose: () => void;
  onOpenPlace: (placeId: string) => void;
}) {
  const { state, milesTo } = usePlaces();
  return (
    <BottomSheet title="Off the map" onClose={onClose}>
      <div className="off-map-list">
        {places.map((place) => (
          <button
            className="off-map-row"
            type="button"
            key={place.id}
            onClick={() => {
              onClose();
              onOpenPlace(place.id);
            }}
          >
            <span>
              <strong>{place.name}</strong>
              <small>
                {[
                  place.cuisine,
                  place.city,
                  distanceLabel(milesTo(place), state.preferences.distanceUnit),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </small>
            </span>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        ))}
      </div>
    </BottomSheet>
  );
}
