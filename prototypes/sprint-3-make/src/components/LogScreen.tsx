import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronRight, LoaderCircle, Search, Sparkles, X } from "lucide-react";
import { todayString } from "../store/clock";
import { byDistance, haversineMiles } from "../store/geo";
import { savePhoto, shrinkPhoto } from "../store/photos";
import { FULL_NOTICE, distanceLabel, usePlaces } from "../store/PlacesStore";
import type { Dish, Place, Visit } from "../store/types";
import BottomSheet from "./BottomSheet";
import EntryRow from "./shared/EntryRow";
import PhotoThumb from "./shared/PhotoThumb";
import { entryNumberLabel } from "./shared/EntryNumber";
import Plate from "./shared/Plate";
import Stamp from "./shared/Stamp";

type LogMode =
  | { type: "guess" }
  | { type: "search" }
  | { type: "place"; placeId: string; resuming: boolean }
  | { type: "saved"; placeId: string; visit: Visit };

function normalized(value: string | null | undefined) {
  return (value ?? "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase();
}

function matches(place: Place, query: string) {
  const needle = normalized(query.trim());
  if (!needle) return true;
  return [place.name, place.cuisine, place.city, place.note].some((value) =>
    normalized(value).includes(needle),
  );
}

function displayDate(date: string) {
  if (date === todayString()) return "Today";
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** Real mode's "You're at" radius and NEARBY radius, straight-line miles. */
const GUESS_RADIUS_MI = 0.25;
const NEARBY_RADIUS_MI = 2;

function LogPlaceRow({ place, onPick }: { place: Place; onPick: (placeId: string) => void }) {
  const { state, milesTo } = usePlaces();
  return (
    <button className="log-place-row" type="button" onClick={() => onPick(place.id)}>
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
  );
}

function DraftDecisionSheet({
  onClose,
  onKeep,
  onToss,
}: {
  onClose: () => void;
  onKeep: () => void;
  onToss: () => void;
}) {
  return (
    <BottomSheet
      title="Keep this draft?"
      onClose={onClose}
      footer={
        <>
          <button className="primary-button" type="button" onClick={onKeep}>
            Keep it
          </button>
          <button className="secondary-button" type="button" onClick={onToss}>
            Toss it
          </button>
        </>
      }
    >
      <p className="draft-sheet-copy">
        Save your half-finished thoughts for later, or start fresh.
      </p>
    </BottomSheet>
  );
}

function DishSheet({ dishIndex, onClose }: { dishIndex: number | null; onClose: () => void }) {
  const { state, dispatch, showNotice } = usePlaces();
  const existing = dishIndex === null ? undefined : state.logDraft.dishes[dishIndex];
  const [name, setName] = useState(existing?.name ?? "");
  const [verdict, setVerdict] = useState<string | null>(existing?.verdict ?? null);
  const [photoId, setPhotoId] = useState<string | undefined>(existing?.photoId);
  const [isAddingPhoto, setIsAddingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(dishIndex);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const pickPhoto = () => {
    if (isAddingPhoto) return;
    fileRef.current?.click();
  };

  const addPhoto = (file: File | undefined) => {
    if (!file || isAddingPhoto) return;
    setIsAddingPhoto(true);
    setPhotoError(null);
    shrinkPhoto(file)
      .then(
        (blob) =>
          savePhoto(blob).catch((error) => {
            showNotice(FULL_NOTICE);
            throw error;
          }),
        (error) => {
          setPhotoError("Couldn't read that photo. Try another?");
          throw error;
        },
      )
      .then((id) => setPhotoId(id))
      .catch(() => undefined)
      .finally(() => setIsAddingPhoto(false));
  };

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const saveCurrent = () => {
    const trimmedName = name.trim();
    if (!trimmedName) return false;
    const dish: Dish = photoId
      ? { name: trimmedName, verdict, photoId }
      : { name: trimmedName, verdict };
    const dishes = [...state.logDraft.dishes];
    if (editingIndex === null) {
      dishes.push(dish);
    } else {
      dishes[editingIndex] = dish;
    }
    dispatch({ type: "setLogDraft", draft: { dishes } });
    return true;
  };

  const addAnother = () => {
    if (!saveCurrent()) return;
    setName("");
    setVerdict(null);
    setPhotoId(undefined);
    setPhotoError(null);
    setEditingIndex(null);
    window.setTimeout(() => inputRef.current?.focus(), 0);
  };

  return (
    <>
      <BottomSheet
        title={editingIndex === null ? "Add a dish" : "Edit dish"}
        className="dish-sheet"
        onClose={onClose}
        footer={
          <>
            <button
              className="secondary-button"
              type="button"
              onClick={addAnother}
              disabled={!name.trim()}
            >
              Add another
            </button>
            <button
              className="primary-button"
              type="button"
              onClick={() => {
                saveCurrent();
                onClose();
              }}
            >
              Done
            </button>
          </>
        }
      >
        <label className="dish-name-field">
          <span>Name</span>
          <input
            ref={inputRef}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="What did you eat?"
          />
        </label>

        <div className="dish-verdicts" aria-label="Dish verdict">
          {state.verdicts.map((option) => {
            const picked = verdict === option.id;
            return (
              <button
                key={option.id}
                className={picked ? "picked" : ""}
                type="button"
                onClick={() => setVerdict(picked ? null : option.id)}
                aria-pressed={picked}
              >
                {picked && <Check size={13} strokeWidth={3} aria-hidden="true" />}
                {option.label}
              </button>
            );
          })}
        </div>

        <input
          ref={fileRef}
          className="sr-only"
          type="file"
          accept="image/*"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => {
            addPhoto(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        {photoId ? (
          <div className="dish-photo-row">
            <PhotoThumb photoId={photoId} label={name.trim() || "this dish"} size={72} />
            <div className="dish-photo-keys">
              <button
                className="secondary-button"
                type="button"
                onClick={pickPhoto}
                disabled={isAddingPhoto}
              >
                {isAddingPhoto ? (
                  <LoaderCircle className="spinner" size={18} aria-label="Adding photo" />
                ) : (
                  "Change photo"
                )}
              </button>
              <button
                className="secondary-button"
                type="button"
                onClick={() => setPhotoId(undefined)}
                disabled={isAddingPhoto}
              >
                Remove photo
              </button>
            </div>
          </div>
        ) : (
          <button
            className="add-photo-button"
            type="button"
            onClick={pickPhoto}
            disabled={isAddingPhoto}
            aria-busy={isAddingPhoto}
          >
            {isAddingPhoto ? (
              <LoaderCircle className="spinner" size={18} aria-label="Adding photo" />
            ) : (
              "Add a photo"
            )}
          </button>
        )}
        {photoError && <p className="photo-error">{photoError}</p>}

        {editingIndex !== null && (
          <button
            className="remove-dish-button"
            type="button"
            onClick={() => {
              dispatch({
                type: "setLogDraft",
                draft: {
                  dishes: state.logDraft.dishes.filter((_, index) => index !== editingIndex),
                },
              });
              onClose();
            }}
          >
            Remove dish
          </button>
        )}
      </BottomSheet>
    </>
  );
}

const ratingAngles = [-120, -60, 0, 60, 120] as const;
const ratingTickAngles = Array.from({ length: 21 }, (_, index) => -120 + index * 12);

function angleForRating(rating: number | null) {
  return rating === null ? 180 : ratingAngles[rating - 1];
}

function RatingDial({
  rating,
  labels,
  onChange,
}: {
  rating: number | null;
  labels: string[];
  onChange: (rating: number) => void;
}) {
  const [angle, setAngle] = useState(() => angleForRating(rating));
  const [dragging, setDragging] = useState(false);
  const angleRef = useRef(angle);
  const ratingRef = useRef(rating);
  const pointerIdRef = useRef<number | null>(null);
  const knobRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ratingRef.current = rating;
    if (!dragging) {
      const nextAngle = angleForRating(rating);
      angleRef.current = nextAngle;
      setAngle(nextAngle);
    }
  }, [dragging, rating]);

  const selectRating = (nextRating: number, vibrate = false) => {
    if (ratingRef.current === nextRating) return;
    ratingRef.current = nextRating;
    onChange(nextRating);
    if (vibrate) {
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      knobRef.current?.animate(
        reducedMotion
          ? [{ opacity: 1 }, { opacity: 0.88 }, { opacity: 1 }]
          : [
              { transform: "translateY(0)" },
              { transform: "translateY(1.5px)", offset: 0.2 },
              { transform: "translateY(0)" },
            ],
        { duration: 70, easing: "ease-out" },
      );
    }
    if (vibrate && "vibrate" in navigator) {
      navigator.vibrate(8);
    }
  };

  const setFromPointer = (clientX: number, clientY: number, target: HTMLElement) => {
    const bounds = target.getBoundingClientRect();
    const centerX = bounds.left + bounds.width / 2;
    const centerY = bounds.top + bounds.height / 2;
    const rawAngle = (Math.atan2(clientX - centerX, -(clientY - centerY)) * 180) / Math.PI;
    const clampedAngle = Math.max(-120, Math.min(120, rawAngle));
    const stopIndex = Math.max(0, Math.min(4, Math.round((clampedAngle + 120) / 60)));

    angleRef.current = clampedAngle;
    setAngle(ratingAngles[stopIndex] + (clampedAngle - ratingAngles[stopIndex]) * 0.4); // magnetic stops
    if (Math.abs(clampedAngle - ratingAngles[stopIndex]) <= 30) {
      selectRating(stopIndex + 1, true);
    }
  };

  const springToRating = (nextRating: number) => {
    const nextAngle = angleForRating(nextRating);
    setDragging(false);
    angleRef.current = nextAngle;
    setAngle(nextAngle);
    selectRating(nextRating);
  };

  const stepRating = (amount: number) => {
    const current = ratingRef.current ?? (amount > 0 ? 0 : 6);
    springToRating(Math.max(1, Math.min(5, current + amount)));
  };

  const label = rating === null ? "Turn to rate" : labels[rating];

  return (
    <div className="rating-dial-control">
      <div className="rating-dial-area">
        <div className="rating-dial-scale" aria-hidden="true">
          {ratingTickAngles.map((tickAngle) => {
            const isStop = ratingAngles.includes(tickAngle as (typeof ratingAngles)[number]);
            const isLit = rating !== null && tickAngle <= ratingAngles[rating - 1];
            return (
              <span
                key={tickAngle}
                className={`rating-dial-tick${isStop ? " stop" : ""}${isLit ? " lit" : ""}`}
                style={
                  {
                    "--tick-angle": `${tickAngle}deg`,
                  } as React.CSSProperties
                }
              />
            );
          })}
        </div>
        {ratingAngles.map((stopAngle, index) => {
          const value = index + 1;
          return (
            <button
              key={value}
              className={`rating-dial-number ${rating === value ? "current" : ""}`}
              style={
                {
                  "--rating-angle": `${stopAngle}deg`,
                } as React.CSSProperties
              }
              type="button"
              onClick={() => springToRating(value)}
              aria-label={`Rate ${value} out of 5, ${labels[value]}`}
            >
              {value}
            </button>
          );
        })}
        <div
          ref={knobRef}
          className={`rating-dial-knob ${dragging ? "dragging" : ""}`}
          role="slider"
          tabIndex={0}
          aria-label="Visit rating"
          aria-valuemin={1}
          aria-valuemax={5}
          aria-valuenow={rating ?? undefined}
          aria-valuetext={
            rating === null ? "Unrated, Turn to rate" : `${rating}, ${labels[rating]}`
          }
          onKeyDown={(event) => {
            if (event.key === "ArrowRight" || event.key === "ArrowUp") {
              event.preventDefault();
              stepRating(1);
            } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
              event.preventDefault();
              stepRating(-1);
            } else if (event.key === "Home") {
              event.preventDefault();
              springToRating(1);
            } else if (event.key === "End") {
              event.preventDefault();
              springToRating(5);
            }
          }}
          onPointerDown={(event) => {
            pointerIdRef.current = event.pointerId;
            event.currentTarget.setPointerCapture(event.pointerId);
            setDragging(true);
            setFromPointer(event.clientX, event.clientY, event.currentTarget);
          }}
          onPointerMove={(event) => {
            if (pointerIdRef.current !== event.pointerId) return;
            setFromPointer(event.clientX, event.clientY, event.currentTarget);
          }}
          onPointerUp={(event) => {
            if (pointerIdRef.current !== event.pointerId) return;
            pointerIdRef.current = null;
            event.currentTarget.releasePointerCapture(event.pointerId);
            const stopIndex = Math.max(0, Math.min(4, Math.round((angleRef.current + 120) / 60)));
            springToRating(stopIndex + 1);
          }}
          onPointerCancel={(event) => {
            if (pointerIdRef.current !== event.pointerId) return;
            pointerIdRef.current = null;
            const nextAngle = angleForRating(ratingRef.current);
            setDragging(false);
            angleRef.current = nextAngle;
            setAngle(nextAngle);
          }}
        >
          <span
            className="rating-dial-turner"
            style={{ transform: `rotate(${angle}deg)` }}
            aria-hidden="true"
          >
            <span className="rating-dial-pointer" />
          </span>
        </div>
      </div>
      <p className="rating-dial-readout" aria-live="polite">
        {label}
      </p>
    </div>
  );
}

function VisitForm({
  place,
  resuming,
  onChangePlace,
  onCancel,
  onSaved,
  isEditing,
}: {
  place: Place;
  resuming: boolean;
  onChangePlace: () => void;
  onCancel: () => void;
  onSaved: (visit: Visit) => void;
  isEditing: boolean;
}) {
  const { state, dispatch, visitsForPlace, milesTo } = usePlaces();
  const [dateEditing, setDateEditing] = useState(false);
  const [showDraftSheet, setShowDraftSheet] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [dishIndex, setDishIndex] = useState<number | null | undefined>(undefined);
  const draft = state.logDraft;
  const placeMoods = state.keptMoods[place.id] ?? [];
  const visits = [...visitsForPlace(place.id)].sort((first, second) =>
    second.date.localeCompare(first.date),
  );
  const latestVisit = visits[0];
  const lovedDish = latestVisit?.dishes.find((dish) => dish.verdict === "loved");
  const lastTime = latestVisit
    ? `Last time: ${
        latestVisit.rating === null ? "unrated" : `${latestVisit.rating} of 5`
      }${lovedDish ? `, loved the ${lovedDish.name.toLocaleLowerCase()}` : ""}`
    : null;

  const updateDraft = (
    update: Partial<{
      rating: number | null;
      date: string;
      note: string;
      dishes: Dish[];
      moodStates: typeof draft.moodStates;
    }>,
  ) => dispatch({ type: "setLogDraft", draft: update });

  const handleCancel = () => {
    if (draft.isDirty) {
      setShowDraftSheet(true);
    } else {
      onCancel();
    }
  };

  const saveVisit = () => {
    if (draft.rating === null || isSaving) return;
    setIsSaving(true);
    window.setTimeout(() => {
      const visit: Visit = {
        id: draft.visitId ?? `v-${place.id}-${Date.now()}`,
        placeId: place.id,
        date: draft.date,
        rating: draft.rating,
        dishes: draft.dishes.map((dish) => ({
          name: dish.name,
          verdict: dish.verdict ?? null,
          ...(dish.photoId ? { photoId: dish.photoId } : {}),
        })),
        note: draft.note,
      };
      dispatch({
        type: "saveLogVisit",
        visit,
        moodStates: draft.moodStates,
      });
      setIsSaving(false);
      onSaved(visit);
    }, 600);
  };

  return (
    <div className="log-form">
      <div className="log-form-content">
        <Plate
          line={`Entry ${entryNumberLabel(place)} · ${
            place.city ?? "Location pending"
          } · ${distanceLabel(milesTo(place), state.preferences.distanceUnit)}`}
          title={place.name}
          action={
            <div className="log-plate-actions">
              <button
                className="log-task-close"
                type="button"
                onClick={handleCancel}
                aria-label="Close log"
              >
                <X size={20} strokeWidth={2.25} aria-hidden="true" />
              </button>
              <button className="log-change-place" type="button" onClick={onChangePlace}>
                Change
              </button>
            </div>
          }
        />
        {resuming && <p className="draft-resume">Picking up where you left off at {place.name}</p>}
        {lastTime && <p className="last-visit">{lastTime}</p>}

        <section className="log-form-section">
          <p className="eyebrow">Rating</p>
          <RatingDial
            rating={draft.rating}
            labels={state.ratingLabels}
            onChange={(rating) => updateDraft({ rating })}
          />
        </section>

        <section className="log-form-section">
          <p className="eyebrow">Date</p>
          <div className="date-row">
            <strong>{displayDate(draft.date)}</strong>
            {dateEditing ? (
              <input
                type="date"
                value={draft.date}
                autoFocus
                onChange={(event) => {
                  updateDraft({ date: event.target.value });
                  setDateEditing(false);
                }}
              />
            ) : (
              <button type="button" onClick={() => setDateEditing(true)}>
                Change
              </button>
            )}
          </div>
        </section>

        <section className="log-form-section">
          <p className="eyebrow">Moods</p>
          <div className="chip-row">
            {placeMoods.map((mood) => {
              const moodState = draft.moodStates[mood] ?? "guessed";
              return (
                <button
                  className={`log-mood-chip ${moodState}`}
                  type="button"
                  key={mood}
                  onClick={() => {
                    const next =
                      moodState === "guessed" ? "kept" : moodState === "kept" ? "off" : "guessed";
                    updateDraft({
                      moodStates: { ...draft.moodStates, [mood]: next },
                    });
                  }}
                >
                  {moodState === "guessed" ? (
                    <Sparkles size={13} aria-hidden="true" />
                  ) : moodState === "kept" ? (
                    <Check size={13} strokeWidth={3} aria-hidden="true" />
                  ) : (
                    <X size={13} strokeWidth={2.5} aria-hidden="true" />
                  )}
                  {mood}
                </button>
              );
            })}
          </div>
        </section>

        <section className="log-form-section">
          <p className="eyebrow">Dishes</p>
          {draft.dishes.length > 0 && (
            <div className="log-dish-list">
              {draft.dishes.map((dish, index) => (
                <div className="log-dish-row" key={`${dish.name}-${index}`}>
                  {dish.photoId ? (
                    <div className="log-dish-head">
                      <PhotoThumb photoId={dish.photoId} label={dish.name} size={48} />
                      <button
                        className="log-dish-edit"
                        type="button"
                        onClick={() => setDishIndex(index)}
                      >
                        {dish.name}
                      </button>
                    </div>
                  ) : (
                    <button
                      className="log-dish-edit"
                      type="button"
                      onClick={() => setDishIndex(index)}
                    >
                      {dish.name}
                    </button>
                  )}
                  <div className="inline-dish-verdicts" aria-label={`Verdict for ${dish.name}`}>
                    {state.verdicts.map((verdict) => {
                      const picked = dish.verdict === verdict.id;
                      return (
                        <button
                          key={verdict.id}
                          className={picked ? "picked" : ""}
                          type="button"
                          onClick={() => {
                            const dishes = [...draft.dishes];
                            dishes[index] = {
                              ...dish,
                              verdict: picked ? null : verdict.id,
                            };
                            updateDraft({ dishes });
                          }}
                          aria-pressed={picked}
                        >
                          {picked && <Check size={11} strokeWidth={3} aria-hidden="true" />}
                          {verdict.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
          <button className="add-dish-button" type="button" onClick={() => setDishIndex(null)}>
            + Add a dish
          </button>
        </section>

        <section className="log-form-section">
          <label className="note-label" htmlFor="visit-note">
            Note
          </label>
          <textarea
            id="visit-note"
            value={draft.note}
            onChange={(event) => updateDraft({ note: event.target.value })}
            placeholder="What do you want to remember?"
            rows={4}
          />
        </section>
      </div>

      <div className="log-save-dock">
        <button
          className="primary-button"
          type="button"
          disabled={draft.rating === null || isSaving}
          onClick={saveVisit}
        >
          {isSaving ? (
            <LoaderCircle className="spinner" size={20} aria-label="Saving visit" />
          ) : draft.rating === null ? (
            "Rate it to save"
          ) : (
            "Stamp it"
          )}
        </button>
      </div>

      {showDraftSheet && (
        <DraftDecisionSheet
          onClose={() => setShowDraftSheet(false)}
          onKeep={onCancel}
          onToss={() => {
            dispatch({ type: "discardLogDraft" });
            onCancel();
          }}
        />
      )}
      {dishIndex !== undefined && (
        <DishSheet dishIndex={dishIndex} onClose={() => setDishIndex(undefined)} />
      )}
    </div>
  );
}

function LoggedConfirmation({
  place,
  visit,
  visitCount,
  dishCount,
  onOpenGuidebook,
  onDone,
}: {
  place: Place;
  visit: Visit;
  visitCount: number;
  dishCount: number;
  onOpenGuidebook: () => void;
  onDone: () => void;
}) {
  const didVibrate = useRef(false);

  useEffect(() => {
    if (!didVibrate.current && "vibrate" in navigator) {
      didVibrate.current = true;
      navigator.vibrate(8);
    }
  }, []);

  return (
    <div className="screen-content logged-screen">
      <div className="logged-stamp">
        {visit.rating !== null && (
          <Stamp
            rating={visit.rating}
            size="l"
            placeName={place.name}
            date={displayDate(visit.date)}
          />
        )}
      </div>
      <h1>Saved. Future you says thanks.</h1>
      <p className="logged-count-line">
        Entry {entryNumberLabel(place)} now has {visitCount} {visitCount === 1 ? "visit" : "visits"}{" "}
        and {dishCount} {dishCount === 1 ? "dish" : "dishes"}.
      </p>
      <div className="logged-actions">
        <button className="secondary-button" type="button" onClick={onOpenGuidebook}>
          See it in my guidebook
        </button>
        <button className="primary-button" type="button" onClick={onDone}>
          Done
        </button>
      </div>
    </div>
  );
}

export default function LogScreen({
  onCancel,
  onDone,
  onOpenGuidebook,
  onEditSaved,
  initialPlaceId,
  editVisitId,
}: {
  onCancel: () => void;
  onDone: () => void;
  onOpenGuidebook: () => void;
  onEditSaved: (visitId: string) => void;
  initialPlaceId?: string | null;
  editVisitId?: string | null;
}) {
  const {
    state,
    dispatch,
    placeById,
    mode: appMode,
    location,
    here,
    positionOf,
    milesTo,
    requestLocation,
    locationOff,
  } = usePlaces();
  const real = appMode === "real";
  const startingPlaceId =
    initialPlaceId ?? (state.logDraft.isDirty ? state.logDraft.placeId : null);
  const initialResuming = Boolean(
    startingPlaceId && state.logDraft.placeId === startingPlaceId && state.logDraft.isDirty,
  );
  const [mode, setMode] = useState<LogMode>(
    startingPlaceId
      ? {
          type: "place",
          placeId: startingPlaceId,
          resuming: initialResuming,
        }
      : real || state.preferences.locationEnabled
        ? { type: "guess" }
        : { type: "search" },
  );
  const [query, setQuery] = useState("");
  const [searchEverywhere, setSearchEverywhere] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [showExitDraftSheet, setShowExitDraftSheet] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const activeEditVisitId = editVisitId ?? state.logDraft.visitId;
  // Real: the guess comes from an actual fix, never from the south Orem fallback.
  const realGuess = useMemo(() => {
    if (!real || location.status !== "on" || !here) return null;
    const ranked = state.places
      .map((place) => {
        const position = positionOf(place);
        return position ? { place, miles: haversineMiles(here, position) } : null;
      })
      .filter((item): item is { place: Place; miles: number } => item !== null)
      .sort((first, second) => first.miles - second.miles);
    const nearest = ranked[0];
    if (!nearest || nearest.miles > GUESS_RADIUS_MI) return null;
    return {
      place: nearest.place,
      nearby: ranked
        .slice(1)
        .filter((item) => item.miles <= NEARBY_RADIUS_MI)
        .slice(0, 3)
        .map((item) => item.place),
    };
  }, [here, location.status, positionOf, real, state.places]);
  const closestSaved = useMemo(
    () => (real ? [...state.places].sort(byDistance(milesTo)).slice(0, 3) : []),
    [milesTo, real, state.places],
  );
  const guessedPlace = real ? realGuess?.place : placeById(state.logGuess.placeId);
  const nearbyPlaces = real
    ? (realGuess?.nearby ?? [])
    : state.logGuess.nearby
        .map((placeId) => placeById(placeId))
        .filter((place): place is Place => Boolean(place));

  // Real only: the Log tab needs a position.
  useEffect(() => {
    if (real) requestLocation();
  }, [real, requestLocation]);

  useEffect(() => {
    if (editVisitId) {
      dispatch({ type: "startEditLogDraft", visitId: editVisitId });
    } else if (startingPlaceId) {
      dispatch({ type: "startLogDraft", placeId: startingPlaceId });
    }
  }, [dispatch, editVisitId, startingPlaceId]);

  const showingSearch = mode.type === "search" || (mode.type === "guess" && real && !realGuess);

  useEffect(() => {
    if (showingSearch) inputRef.current?.focus();
  }, [showingSearch]);

  const locationOffLine = locationOff ? (
    <p className="location-off-line">Location's off, so distances are from south Orem.</p>
  ) : null;

  const results = useMemo(
    () => (query.trim() ? state.places.filter((place) => matches(place, query)) : []),
    [query, state.places],
  );

  const pickPlace = (placeId: string) => {
    const resuming = state.logDraft.placeId === placeId && state.logDraft.isDirty;
    dispatch({ type: "startLogDraft", placeId });
    setMode({ type: "place", placeId, resuming });
  };

  const cancelFinder = () => {
    if (state.logDraft.isDirty) {
      setShowExitDraftSheet(true);
    } else {
      onCancel();
    }
  };

  const exitDraftSheet = showExitDraftSheet ? (
    <DraftDecisionSheet
      onClose={() => setShowExitDraftSheet(false)}
      onKeep={onCancel}
      onToss={() => {
        dispatch({ type: "discardLogDraft" });
        onCancel();
      }}
    />
  ) : null;

  const addOwnPlace = () => {
    const name = query.trim();
    if (!name || isAdding) return;
    setIsAdding(true);
    window.setTimeout(() => {
      const place: Place = {
        id: `my-spot-${Date.now()}`,
        name,
        cuisine: "My own spot",
        groups: [],
        city: "Somewhere",
        address: "",
        src: [],
        from: "Added by me",
        lists: [],
        google: null,
        lat: null,
        lng: null,
        mi: null,
        moods: [],
        hours: null,
      };
      dispatch({ type: "addPlace", place });
      setIsAdding(false);
      pickPlace(place.id);
    }, 600);
  };

  if (mode.type === "saved") {
    const place = placeById(mode.placeId);
    if (!place) return <div className="screen-content" />;
    const placeVisits = state.visits.filter((visit) => visit.placeId === place.id);
    return (
      <LoggedConfirmation
        place={place}
        visit={mode.visit}
        visitCount={placeVisits.length}
        dishCount={placeVisits.reduce((total, visit) => total + visit.dishes.length, 0)}
        onOpenGuidebook={onOpenGuidebook}
        onDone={onDone}
      />
    );
  }

  if (mode.type === "place") {
    const place = placeById(mode.placeId);
    if (
      !place ||
      state.logDraft.placeId !== place.id ||
      (editVisitId && state.logDraft.visitId !== editVisitId)
    ) {
      return <div className="screen-content" />;
    }
    return (
      <VisitForm
        place={place}
        resuming={mode.resuming}
        isEditing={Boolean(activeEditVisitId)}
        onChangePlace={() => setMode({ type: "search" })}
        onCancel={onCancel}
        onSaved={(visit) => {
          if (activeEditVisitId) {
            onEditSaved(visit.id);
          } else {
            setMode({ type: "saved", placeId: place.id, visit });
          }
        }}
      />
    );
  }

  if (showingSearch) {
    return (
      <>
        <div className="screen-content log-screen">
          <button
            className="log-task-close log-task-close-flow"
            type="button"
            onClick={cancelFinder}
            aria-label="Close log"
          >
            <X size={20} strokeWidth={2.25} aria-hidden="true" />
          </button>
          <div className="log-top-row">
            <div>
              <p className="eyebrow">Log a visit</p>
              <h1>Where were you?</h1>
            </div>
          </div>

          <label className="search-field log-search-field">
            <Search size={19} strokeWidth={2} aria-hidden="true" />
            <span className="sr-only">Search saved places</span>
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setSearchEverywhere(false);
                // Once typing starts, a late location fix mustn't swap the screen.
                if (mode.type !== "search") setMode({ type: "search" });
              }}
              placeholder={`Search my ${state.places.length} ${
                state.places.length === 1 ? "place" : "places"
              }`}
            />
          </label>
          {locationOffLine}

          {closestSaved.length > 0 && (
            <section className="log-closest">
              <p className="eyebrow">Closest saved</p>
              <div>
                {closestSaved.map((place) => (
                  <LogPlaceRow key={place.id} place={place} onPick={pickPlace} />
                ))}
              </div>
            </section>
          )}

          {query.trim() ? (
            searchEverywhere ? (
              <div className="log-add-own">
                <p>Not in your places yet.</p>
                <button
                  className="primary-button"
                  type="button"
                  onClick={addOwnPlace}
                  disabled={isAdding}
                >
                  {isAdding ? (
                    <LoaderCircle className="spinner" size={20} aria-label="Adding place" />
                  ) : (
                    `Add "${query.trim()}" as my own spot`
                  )}
                </button>
              </div>
            ) : (
              <div className="log-search-results">
                {results.map((place) => (
                  <LogPlaceRow key={place.id} place={place} onPick={pickPlace} />
                ))}
                <button
                  className="search-everywhere-row"
                  type="button"
                  onClick={() => setSearchEverywhere(true)}
                >
                  <span>
                    <Search size={18} aria-hidden="true" />
                    Search everywhere
                  </span>
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </div>
            )
          ) : (
            <p className="log-search-hint">Type a place. We’ll do the digging.</p>
          )}
        </div>
        {exitDraftSheet}
      </>
    );
  }

  return (
    <>
      <div className="screen-content log-screen">
        {guessedPlace ? (
          <>
            <Plate
              line="You're at"
              title={guessedPlace.name}
              action={
                <button
                  className="log-task-close"
                  type="button"
                  onClick={cancelFinder}
                  aria-label="Close log"
                >
                  <X size={20} strokeWidth={2.25} aria-hidden="true" />
                </button>
              }
            />
            <div className="log-confirm-actions">
              <button
                className="primary-button"
                type="button"
                onClick={() => pickPlace(guessedPlace.id)}
              >
                Yes, log it
              </button>
              <button
                className="secondary-button"
                type="button"
                onClick={() => setMode({ type: "search" })}
              >
                Not here
              </button>
            </div>
          </>
        ) : (
          <>
            <button
              className="log-task-close log-task-close-flow"
              type="button"
              onClick={cancelFinder}
              aria-label="Close log"
            >
              <X size={20} strokeWidth={2.25} aria-hidden="true" />
            </button>
            <p className="placeholder">No location guess this time.</p>
          </>
        )}

        {locationOffLine}

        <button
          className="log-search-bar"
          type="button"
          onClick={() => setMode({ type: "search" })}
        >
          <Search size={19} aria-hidden="true" />
          <span>Somewhere else? Search my places</span>
          <ChevronRight size={18} aria-hidden="true" />
        </button>

        <section className="log-nearby">
          <p className="eyebrow">Nearby</p>
          <div>
            {nearbyPlaces.map((place) => (
              <EntryRow key={place.id} place={place} onOpen={pickPlace} />
            ))}
          </div>
        </section>
      </div>
      {exitDraftSheet}
    </>
  );
}
