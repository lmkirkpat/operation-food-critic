import { useMemo, useState } from "react";
import { Check, ChevronDown, ChevronLeft } from "lucide-react";
import { todayString } from "../store/clock";
import { usePlaces } from "../store/PlacesStore";
import type { Place, Visit } from "../store/types";
import BottomSheet from "./BottomSheet";
import EntryNumber from "./shared/EntryNumber";
import PhotoThumb from "./shared/PhotoThumb";
import Plate from "./shared/Plate";
import Stamp from "./shared/Stamp";
import StatStrip from "./shared/StatStrip";

type GuideView = "newest" | "top";

interface GuidebookScreenProps {
  selectedVisitId: string | null;
  onSelectVisit: (visitId: string | null) => void;
  onOpenProfile: () => void;
  onLogVisit: () => void;
  onEditVisit: (visitId: string, placeId: string) => void;
  onOpenPlace: (placeId: string) => void;
}

function shortCity(city: string | null) {
  return city?.split(",")[0].trim() ?? "Somewhere";
}

function parsedDate(date: string) {
  return new Date(`${date}T00:00:00`);
}

function isToday(date: string) {
  return date === todayString();
}

function cardDate(date: string) {
  if (isToday(date)) return "Today";
  return parsedDate(date).toLocaleDateString("en-GB", {
    month: "short",
    day: "numeric",
  });
}

function detailDate(date: string) {
  return parsedDate(date).toLocaleDateString("en-GB", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function monthLabel(date: string) {
  return parsedDate(date)
    .toLocaleDateString("en-US", { month: "long" })
    .toLocaleUpperCase();
}

function VisitCard({
  visit,
  place,
  verdictLabels,
  onOpen,
}: {
  visit: Visit;
  place: Place;
  verdictLabels: Record<string, string>;
  onOpen: () => void;
}) {
  const dishes = visit.dishes
    .map((dish) => {
      const verdict = dish.verdict
        ? verdictLabels[dish.verdict]?.toLocaleLowerCase() ?? dish.verdict
        : "";
      return `${dish.name}${verdict ? ` ${verdict}` : ""}`;
    })
    .join(", ");

  return (
    <button className="guide-visit-card" type="button" onClick={onOpen}>
      <EntryNumber place={place} />
      <span className="guide-visit-stamp">
        {visit.rating !== null ? (
          <Stamp rating={visit.rating} size="m" />
        ) : (
          <span className="guide-unrated-stamp" aria-label="Unrated">
            —
          </span>
        )}
      </span>
      <span className="guide-visit-copy">
        <strong>{place.name}</strong>
        <span>
          {cardDate(visit.date)}
          {dishes ? ` · ${dishes}` : ""}
        </span>
      </span>
    </button>
  );
}

function VisitDetail({
  visit,
  place,
  onBack,
  onEdit,
  onOpenPlace,
}: {
  visit: Visit;
  place: Place;
  onBack: () => void;
  onEdit: () => void;
  onOpenPlace: () => void;
}) {
  const { state } = usePlaces();
  const noDetails = visit.dishes.length === 0 && !visit.note.trim();
  const placeVisits = state.visits
    .filter((candidate) => candidate.placeId === place.id)
    .sort((first, second) => first.date.localeCompare(second.date));
  const visitNumber =
    placeVisits.findIndex((candidate) => candidate.id === visit.id) + 1;
  const verdictLabels = Object.fromEntries(
    state.verdicts.map((verdict) => [verdict.id, verdict.label]),
  );

  return (
    <div className="visit-detail">
      <div className="visit-detail-content">
        <Plate
          line={`Visit · ${detailDate(visit.date)}`}
          title={place.name}
          back={
            <button
              className="plate-back-button"
              type="button"
              onClick={onBack}
            >
              <ChevronLeft size={20} strokeWidth={2.25} aria-hidden="true" />
              Back
            </button>
          }
        />

        <section className="visit-rating-summary">
          {visit.rating !== null ? (
            <Stamp rating={visit.rating} size="m" />
          ) : (
            <span className="visit-unrated-stamp" aria-label="Unrated">
              —
            </span>
          )}
          <div>
            <strong>
              {visit.rating === null
                ? "Unrated"
                : state.ratingLabels[visit.rating]}
            </strong>
            <span>
              Visit {visitNumber || 1} · {shortCity(place.city)}
            </span>
          </div>
        </section>

        {noDetails ? (
          <button
            className="add-visit-details-card"
            type="button"
            onClick={onEdit}
          >
            Add what you ate
          </button>
        ) : (
          <>
            <section className="visit-detail-section">
              <p className="eyebrow">What I ate</p>
              {visit.dishes.length > 0 ? (
                <div className="visit-dishes">
                  {visit.dishes.map((dish, index) => (
                    <div key={`${dish.name}-${index}`}>
                      {dish.photoId ? (
                        <span className="visit-dish-with-photo">
                          <PhotoThumb
                            photoId={dish.photoId}
                            label={dish.name}
                            size={48}
                          />
                          <span>{dish.name}</span>
                        </span>
                      ) : (
                        <span>{dish.name}</span>
                      )}
                      {dish.verdict && (
                        <strong
                          className={
                            dish.verdict === "loved" ? "loved" : ""
                          }
                        >
                          {verdictLabels[dish.verdict] ?? dish.verdict}
                        </strong>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="empty-copy">No dishes added.</p>
              )}
            </section>
            <section className="visit-detail-section">
              <p className="eyebrow">Note</p>
              <p className="visit-note">
                {visit.note || "No note this time."}
              </p>
            </section>
          </>
        )}
      </div>

      <div className="visit-action-dock">
        <button className="secondary-button" type="button" onClick={onEdit}>
          Edit this visit
        </button>
        <button
          className="primary-button"
          type="button"
          onClick={onOpenPlace}
        >
          Go again
        </button>
      </div>
    </div>
  );
}

export default function GuidebookScreen({
  selectedVisitId,
  onSelectVisit,
  onOpenProfile,
  onLogVisit,
  onEditVisit,
  onOpenPlace,
}: GuidebookScreenProps) {
  const { state, placeById } = usePlaces();
  const [view, setView] = useState<GuideView>(
    state.preferences.guidebookOpensOn,
  );
  const [cuisines, setCuisines] = useState<string[]>([]);
  const [showCuisineSheet, setShowCuisineSheet] = useState(false);

  const visitRows = useMemo(
    () =>
      state.visits
        .map((visit) => {
          const place = placeById(visit.placeId);
          return place ? { visit, place } : null;
        })
        .filter(
          (
            row,
          ): row is {
            visit: Visit;
            place: Place;
          } => Boolean(row),
        ),
    [placeById, state.visits],
  );

  const visitedCuisineCounts = useMemo(
    () =>
      Object.fromEntries(
        state.cuisineGroups
          .map((cuisine) => [
            cuisine,
            visitRows.filter(
              ({ place }) =>
                place.cuisine === cuisine || place.groups.includes(cuisine),
            ).length,
          ])
          .filter(([, count]) => Number(count) > 0),
      ) as Record<string, number>,
    [state.cuisineGroups, visitRows],
  );

  const filteredRows = visitRows
    .filter(
      ({ place }) =>
        cuisines.length === 0 ||
        cuisines.some(
          (cuisine) =>
            place.cuisine === cuisine || place.groups.includes(cuisine),
        ),
    )
    .sort((first, second) =>
      second.visit.date.localeCompare(first.visit.date),
    );

  if (selectedVisitId) {
    const visit = state.visits.find(
      (candidate) => candidate.id === selectedVisitId,
    );
    const place = visit ? placeById(visit.placeId) : undefined;
    if (visit && place) {
      return (
        <VisitDetail
          visit={visit}
          place={place}
          onBack={() => onSelectVisit(null)}
          onEdit={() => onEditVisit(visit.id, place.id)}
          onOpenPlace={() => onOpenPlace(place.id)}
        />
      );
    }
  }

  const stats = {
    visits: filteredRows.length,
    dishes: filteredRows.reduce(
      (total, { visit }) => total + visit.dishes.length,
      0,
    ),
    cities: new Set(
      filteredRows
        .map(({ place }) => place.city)
        .filter((city): city is string => Boolean(city)),
    ).size,
  };

  const groupedNewest = new Map<string, typeof filteredRows>();
  filteredRows.forEach((row) => {
    const month = monthLabel(row.visit.date);
    groupedNewest.set(month, [...(groupedNewest.get(month) ?? []), row]);
  });
  const topGroups = [
    {
      label: "5 of 5",
      rows: filteredRows.filter(({ visit }) => visit.rating === 5),
    },
    {
      label: "4 of 5",
      rows: filteredRows.filter(({ visit }) => visit.rating === 4),
    },
    {
      label: "3 or lower",
      rows: filteredRows.filter(
        ({ visit }) => visit.rating !== null && visit.rating <= 3,
      ),
    },
  ];

  const cuisineChipLabel =
    cuisines.length === 0
      ? "Cuisine"
      : cuisines.length === 1
        ? cuisines[0]
        : `${cuisines.length} cuisines`;
  const verdictLabels = Object.fromEntries(
    state.verdicts.map((verdict) => [verdict.id, verdict.label]),
  );

  return (
    <div className="screen-content guidebook-screen">
      <Plate
        line="Operation Food Critic"
        title="Guidebook"
        action={
          <button
            className="me-button"
            type="button"
            onClick={onOpenProfile}
            aria-label="Open profile"
          >
            <span>Me</span>
          </button>
        }
      />

      <StatStrip
        items={[
          { value: stats.visits, label: "Visits" },
          { value: stats.dishes, label: "Dishes" },
          { value: stats.cities, label: "Cities" },
        ]}
      />

      <div className="guide-controls">
        <div className="guide-sort-keys">
          {(["newest", "top"] as const).map((option) => {
            const picked = view === option;
            return (
              <button
                className={picked ? "picked" : ""}
                type="button"
                key={option}
                onClick={() => setView(option)}
                aria-pressed={picked}
              >
                {picked && (
                  <Check size={13} strokeWidth={3} aria-hidden="true" />
                )}
                {option === "newest" ? "Newest" : "Top rated"}
              </button>
            );
          })}
        </div>

        <button
          className={`guide-cuisine-chip ${
            cuisines.length > 0 ? "active" : ""
          }`}
          type="button"
          onClick={() => setShowCuisineSheet(true)}
        >
          {cuisines.length > 0 && (
            <Check size={13} strokeWidth={3} aria-hidden="true" />
          )}
          {cuisineChipLabel}
          <ChevronDown size={14} aria-hidden="true" />
        </button>
      </div>

      {state.visits.length === 0 ? (
        <div className="guide-empty">
          <div className="guide-empty-stamp" aria-hidden="true" />
          <p>Your first stamp goes here.</p>
          <button className="primary-button" type="button" onClick={onLogVisit}>
            Log a visit
          </button>
        </div>
      ) : filteredRows.length === 0 ? (
        <div className="guide-empty">
          <p>No visits match those cuisines.</p>
          <button
            className="secondary-button"
            type="button"
            onClick={() => setCuisines([])}
          >
            Clear cuisines
          </button>
        </div>
      ) : view === "newest" ? (
        <div className="guide-sections">
          {[...groupedNewest.entries()].map(([month, rows]) => (
            <section key={month}>
              <p className="eyebrow">{month}</p>
              <div className="guide-card-stack">
                {rows.map(({ visit, place }) => (
                  <VisitCard
                    key={visit.id}
                    visit={visit}
                    place={place}
                    verdictLabels={verdictLabels}
                    onOpen={() => onSelectVisit(visit.id)}
                  />
                ))}
              </div>
            </section>
          ))}
          {state.visits.length === 1 && (
            <p className="one-visit-line">One down. Plenty to go.</p>
          )}
        </div>
      ) : (
        <div className="guide-sections">
          {topGroups
            .filter((group) => group.rows.length > 0)
            .map((group) => (
              <section key={group.label}>
                <p className="eyebrow">{group.label}</p>
                <div className="guide-card-stack">
                  {group.rows.map(({ visit, place }) => (
                    <VisitCard
                      key={visit.id}
                      visit={visit}
                      place={place}
                      verdictLabels={verdictLabels}
                      onOpen={() => onSelectVisit(visit.id)}
                    />
                  ))}
                </div>
              </section>
            ))}
          {state.visits.length === 1 && (
            <p className="one-visit-line">One down. Plenty to go.</p>
          )}
        </div>
      )}

      {showCuisineSheet && (
        <BottomSheet
          title="Filter cuisines"
          onClose={() => setShowCuisineSheet(false)}
          footer={
            <>
              <button
                className="secondary-button"
                type="button"
                onClick={() => setCuisines([])}
              >
                Clear all
              </button>
              <button
                className="primary-button"
                type="button"
                onClick={() => setShowCuisineSheet(false)}
              >
                Done
              </button>
            </>
          }
        >
          {Object.entries(visitedCuisineCounts).map(([cuisine, count]) => {
            const picked = cuisines.includes(cuisine);
            return (
              <button
                className={`sheet-pick-row ${picked ? "picked" : ""}`}
                type="button"
                key={cuisine}
                onClick={() =>
                  setCuisines((current) =>
                    current.includes(cuisine)
                      ? current.filter((item) => item !== cuisine)
                      : [...current, cuisine],
                  )
                }
                aria-pressed={picked}
              >
                <span>{cuisine}</span>
                <span className="pick-meta">
                  {count}
                  {picked && (
                    <Check size={16} strokeWidth={3} aria-hidden="true" />
                  )}
                </span>
              </button>
            );
          })}
        </BottomSheet>
      )}
    </div>
  );
}
