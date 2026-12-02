import { useState } from "react";
import {
  CalendarCheck,
  Check,
  ChevronLeft,
  ListPlus,
  MapPinned,
  Moon,
  Plus,
  Sparkles,
} from "lucide-react";
import {
  directionsDestination,
  directionsUrl,
  openExternal,
} from "../store/directions";
import {
  distanceLabel,
  isOpenNow,
  usePlaces,
} from "../store/PlacesStore";
import type { Place, Visit } from "../store/types";
import BottomSheet from "./BottomSheet";
import NewListSheet from "./NewListSheet";
import { entryNumberLabel } from "./shared/EntryNumber";
import Plate from "./shared/Plate";
import Stamp from "./shared/Stamp";

function formatHour(value: number) {
  const normalized = ((value % 24) + 24) % 24;
  let hour = Math.floor(normalized);
  const minutes = Math.round((normalized - hour) * 60);
  if (minutes === 60) hour = (hour + 1) % 24;
  const suffix = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;
  return `${displayHour}${minutes && minutes !== 60 ? `:${String(minutes).padStart(2, "0")}` : ""} ${suffix}`;
}

function hoursLine(place: Place) {
  if (place.status === "closed") return "Temporarily closed";
  if (!place.hours) return "Hours unknown";
  const [open, close] = place.hours;
  return isOpenNow(place)
    ? `Open now · until ${formatHour(close)}`
    : `Closed now · opens ${formatHour(open)}`;
}

function visitDate(date: string) {
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("en-GB", {
    month: "short",
    day: "numeric",
  });
}

function MoodSheet({
  placeId,
  initialMoods,
  onClose,
}: {
  placeId: string;
  initialMoods: string[];
  onClose: () => void;
}) {
  const { state, dispatch } = usePlaces();
  const [selected, setSelected] = useState(initialMoods);
  const picked = state.moods.filter((mood) => selected.includes(mood));
  const other = state.moods.filter((mood) => !selected.includes(mood));

  const toggle = (mood: string) => {
    setSelected((current) =>
      current.includes(mood)
        ? current.filter((item) => item !== mood)
        : [...current, mood],
    );
  };

  const rows = (moods: string[]) =>
    moods.map((mood) => {
      const isPicked = selected.includes(mood);
      return (
        <button
          key={mood}
          className={`sheet-pick-row ${isPicked ? "picked" : ""}`}
          type="button"
          onClick={() => toggle(mood)}
          aria-pressed={isPicked}
        >
          <span>{mood}</span>
          {isPicked && <Check size={16} strokeWidth={3} aria-hidden="true" />}
        </button>
      );
    });

  return (
    <BottomSheet
      title="Edit moods"
      onClose={onClose}
      footer={
        <button
          className="primary-button sheet-done-button"
          type="button"
          onClick={() => {
            dispatch({ type: "setPlaceMoods", placeId, moods: selected });
            onClose();
          }}
        >
          Done
        </button>
      }
    >
      {picked.length > 0 && (
        <>
          <p className="sheet-section-label">On this place</p>
          {rows(picked)}
        </>
      )}
      {other.length > 0 && (
        <>
          <p className="sheet-section-label">Add another</p>
          {rows(other)}
        </>
      )}
    </BottomSheet>
  );
}

function ListsSheet({
  place,
  onClose,
  onNewList,
}: {
  place: Place;
  onClose: () => void;
  onNewList: () => void;
}) {
  const { state, dispatch } = usePlaces();

  return (
    <BottomSheet
      title="Add to a list"
      onClose={onClose}
      footer={
        <button
          className="primary-button sheet-done-button"
          type="button"
          onClick={onClose}
        >
          Done
        </button>
      }
    >
      {state.lists.map((list) => {
        const picked = place.lists.includes(list.id);
        return (
          <button
            key={list.id}
            className={`sheet-pick-row ${picked ? "picked" : ""}`}
            type="button"
            onClick={() =>
              dispatch({
                type: "togglePlaceList",
                placeId: place.id,
                listId: list.id,
              })
            }
            aria-pressed={picked}
          >
            <span>{list.name}</span>
            {picked && <Check size={16} strokeWidth={3} aria-hidden="true" />}
          </button>
        );
      })}
      <button className="sheet-new-list-row" type="button" onClick={onNewList}>
        + New list
      </button>
    </BottomSheet>
  );
}

function VisitCard({
  visit,
  verdictLabels,
  ratingLabels,
}: {
  visit: Visit;
  verdictLabels: Record<string, string>;
  ratingLabels: string[];
}) {
  const ratingLabel =
    visit.rating !== null ? ratingLabels[visit.rating] : "Not rated";

  return (
    <article className="visit-card">
      {visit.rating !== null ? (
        <Stamp rating={visit.rating} size="s" />
      ) : (
        <span className="visit-stamp-placeholder" aria-label="Not rated">
          —
        </span>
      )}
      <div className="visit-row-copy">
        <strong>
          {visitDate(visit.date)} · {ratingLabel}
        </strong>
        {visit.dishes.length > 0 && (
          <ul className="dish-list">
            {visit.dishes.map((dish, index) => (
              <li key={`${dish.name}-${index}`}>
                {dish.name}
                {dish.verdict &&
                  ` · ${verdictLabels[dish.verdict] ?? dish.verdict}`}
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}

export default function PlacePage({
  placeId,
  onBack,
  onLogVisit,
}: {
  placeId: string;
  onBack: () => void;
  onLogVisit: (placeId: string) => void;
}) {
  const { state, dispatch, placeById, visitsForPlace, milesTo, positionOf } =
    usePlaces();
  const [sheet, setSheet] = useState<
    "moods" | "lists" | "new-list" | null
  >(null);
  const place = placeById(placeId);

  if (!place) {
    return (
      <div className="screen-content">
        <button className="paper-back-button" type="button" onClick={onBack}>
          <ChevronLeft size={20} />
          Back
        </button>
        <h1>Spot not found</h1>
      </div>
    );
  }

  const moods = state.keptMoods[place.id] ?? [];
  const confirmed = new Set(state.confirmedMoods[place.id] ?? []);
  const visits = visitsForPlace(place.id);
  const listNames = state.lists
    .filter((list) => place.lists.includes(list.id))
    .map((list) => list.name);
  const verdictLabels = Object.fromEntries(
    state.verdicts.map((verdict) => [verdict.id, verdict.label]),
  );
  const note = place.note ?? "";
  const takesReservations =
    !/no reservations/i.test(note) &&
    /(reservations?|opentable|toast|resy)/i.test(note);
  const openLate = place.hours !== null && place.hours[1] >= 22;
  const facts = [
    openLate
      ? { label: "Open late", Icon: Moon }
      : null,
    takesReservations
      ? { label: "Takes reservations", Icon: CalendarCheck }
      : null,
    place.locs
      ? { label: `${place.locs} locations`, Icon: MapPinned }
      : null,
  ].filter(
    (
      fact,
    ): fact is {
      label: string;
      Icon: typeof Moon;
    } => fact !== null,
  );

  const destination = directionsDestination(place, positionOf(place));

  return (
    <div className="place-page">
      <Plate
        line={`Entry ${entryNumberLabel(place)} · ${
          place.city ?? "Location pending"
        } · ${distanceLabel(
          milesTo(place),
          state.preferences.distanceUnit,
        )}`}
        title={place.name}
        back={
          <button
            className="plate-back-button"
            type="button"
            onClick={onBack}
          >
            <ChevronLeft size={20} strokeWidth={2.25} />
            <span>Back</span>
          </button>
        }
      />

      <div className="place-content">
        <header className="place-header">
          <p>{place.cuisine}</p>
          <strong className="hours-line">{hoursLine(place)}</strong>
        </header>

        <section className="place-section">
          <p className="eyebrow">Moods</p>
          <div className="chip-row">
            {moods.map((mood) => {
              const isConfirmed = confirmed.has(mood);
              return (
                <span
                  className={`mood-chip ${isConfirmed ? "kept" : "guessed"}`}
                  key={mood}
                >
                  {!isConfirmed && (
                    <Sparkles size={14} aria-label="Guessed mood" />
                  )}
                  {isConfirmed && (
                    <Check size={14} strokeWidth={3} aria-hidden="true" />
                  )}
                  {mood}
                </span>
              );
            })}
            <button
              className="edit-moods-button"
              type="button"
              onClick={() => setSheet("moods")}
            >
              Edit moods
            </button>
          </div>
        </section>

        {facts.length > 0 && (
          <div className="place-pictograms" aria-label="Place facts">
            {facts.map(({ label, Icon }) => (
              <span key={label}>
                <Icon size={16} strokeWidth={2.25} aria-hidden="true" />
                {label}
              </span>
            ))}
          </div>
        )}

        <section className="place-section">
          <p className="eyebrow">Why I saved it</p>
          <p className="place-note-full">
            {place.note || "No note. Past you was feeling mysterious."}
          </p>
        </section>

        <section className="place-section">
          <p className="eyebrow">From</p>
          <p className="place-source">{place.from}</p>
        </section>

        <section className="place-section">
          <p className="eyebrow">On lists</p>
          {listNames.length > 0 ? (
            <div className="plain-chip-row">
              {listNames.map((name) => (
                <span key={name}>{name}</span>
              ))}
            </div>
          ) : (
            <p className="empty-copy">No lists yet.</p>
          )}
        </section>

        <section className="place-section visits-section">
          <p className="eyebrow">My visits</p>
          {visits.length > 0 ? (
            <div className="visit-stack">
              {visits.map((visit) => (
                <VisitCard
                  key={visit.id}
                  visit={visit}
                  verdictLabels={verdictLabels}
                  ratingLabels={state.ratingLabels}
                />
              ))}
            </div>
          ) : (
            <p className="empty-copy">Not been yet.</p>
          )}
        </section>
      </div>

      <div className="place-action-dock">
        <div className="place-secondary-actions">
          <button
            className="secondary-button"
            type="button"
            disabled={!destination}
            aria-describedby={destination ? undefined : "no-address-line"}
            onClick={() => {
              if (destination) openExternal(directionsUrl(place, destination));
            }}
          >
            <MapPinned size={17} aria-hidden="true" />
            Directions
          </button>
          <button
            className="secondary-button"
            type="button"
            onClick={() => setSheet("lists")}
          >
            <ListPlus size={17} aria-hidden="true" />
            Add to list
          </button>
        </div>
        {!destination && (
          <p className="no-address-line" id="no-address-line">
            No address yet.
          </p>
        )}
        <button
          className="primary-button"
          type="button"
          onClick={() => onLogVisit(place.id)}
        >
          <Plus size={18} aria-hidden="true" />
          Log a visit
        </button>
      </div>

      {sheet === "moods" && (
        <MoodSheet
          placeId={place.id}
          initialMoods={moods}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === "lists" && (
        <ListsSheet
          place={place}
          onClose={() => setSheet(null)}
          onNewList={() => setSheet("new-list")}
        />
      )}
      {sheet === "new-list" && (
        <NewListSheet
          onClose={() => setSheet("lists")}
          onCreated={(list) => {
            dispatch({
              type: "togglePlaceList",
              placeId: place.id,
              listId: list.id,
            });
            setSheet("lists");
          }}
        />
      )}
    </div>
  );
}
