import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronRight, ClipboardPaste, LoaderCircle, Search } from "lucide-react";
import data from "../data/loadPlaces";
import { ROAD_FACTOR, haversineMiles } from "../store/geo";
import {
  captionWithoutLinks,
  guessMoods,
  guessNameFromText,
  lookUpPlace,
  matchSavedPlace,
  normalizeForMatch,
  type LookupResult,
} from "../store/linkMatch";
import { usePlaces } from "../store/PlacesStore";
import type { Place } from "../store/types";
import BottomSheet from "./BottomSheet";
import { SharePlaceSlip } from "./ShareDemo";

export type LinkArrival = "paste" | "shortcut" | "android";

/** Opens the Save from a link sheet: from the Find key, or arriving from a share sheet. */
export interface LinkRequest {
  key: number;
  text: string;
  arrival: LinkArrival;
  startedAt: number;
}

export interface LinkSaved {
  place: Place;
  arrival: LinkArrival;
  seconds: number;
}

type Picked = { kind: "lookup"; result: LookupResult } | { kind: "name-only" };

function slug(value: string) {
  return normalizeForMatch(value).replace(/ /g, "-").slice(0, 40) || "spot";
}

/** Demo has no device position, so a new place's mi is measured from data.origin, like the seed's. */
function demoMiles(lat: number, lng: number): number | null {
  const { lat: originLat, lng: originLng } = data.origin;
  if (originLat === null || originLng === null) return null;
  const miles = haversineMiles({ lat: originLat, lng: originLng }, { lat, lng }) * ROAD_FACTOR;
  return Math.round(miles * 10) / 10;
}

function buildPlace(name: string, picked: Picked, caption: string, moods: string[]): Place {
  const base = {
    id: `${slug(name)}-${Date.now().toString(36)}`,
    name,
    groups: [],
    src: ["Instagram"],
    from: "Saved from a link",
    lists: [],
    note: captionWithoutLinks(caption) || undefined,
    google: null,
    moods,
    hours: null,
  };
  if (picked.kind === "name-only") {
    return {
      ...base,
      cuisine: "My own spot",
      city: "Somewhere",
      address: "",
      lat: null,
      lng: null,
      mi: null,
    };
  }
  const { result } = picked;
  return {
    ...base,
    cuisine: result.cuisine,
    city: result.city,
    address: result.address,
    lat: result.lat,
    lng: result.lng,
    glat: result.lat,
    glng: result.lng,
    mi: demoMiles(result.lat, result.lng),
  };
}

function LinkSheet({
  request,
  onClose,
  onOpenPlace,
  onSaved,
}: {
  request: LinkRequest;
  onClose: () => void;
  onOpenPlace: (placeId: string) => void;
  onSaved: (saved: LinkSaved) => void;
}) {
  const { state, dispatch } = usePlaces();
  const [text, setText] = useState(request.text);
  const [notIt, setNotIt] = useState(false);
  const [name, setName] = useState(() => guessNameFromText(request.text));
  const [nameTouched, setNameTouched] = useState(false);
  const [lookup, setLookup] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [results, setResults] = useState<LookupResult[]>([]);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [moods, setMoods] = useState<string[]>(() => guessMoods(request.text));
  const [lists, setLists] = useState<string[]>(() =>
    state.lists.some((list) => list.id === "ig-food") ? ["ig-food"] : [],
  );
  const [showLists, setShowLists] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const hasText = text.trim().length > 0;
  const match = useMemo(
    () => (hasText ? matchSavedPlace(text, state.places) : null),
    [hasText, state.places, text],
  );
  const moodOptions = useMemo(
    () =>
      [...new Set([...state.quickMoods, ...moods])].filter(
        (mood) => state.moods.includes(mood) || moods.includes(mood),
      ),
    [moods, state.moods, state.quickMoods],
  );

  useEffect(() => {
    if (!request.text) fieldRef.current?.focus();
  }, [request.text]);

  const changeText = (next: string) => {
    setText(next);
    setNotIt(false);
    setPicked(null);
    setLookup("idle");
    setResults([]);
    setMoods(guessMoods(next));
    if (!nameTouched) setName(guessNameFromText(next));
  };

  const paste = () => {
    if (!navigator.clipboard?.readText) {
      fieldRef.current?.focus();
      return;
    }
    navigator.clipboard
      .readText()
      .then((clip) => {
        if (clip.trim()) changeText(clip);
        else fieldRef.current?.focus();
      })
      .catch(() => fieldRef.current?.focus());
  };

  const runLookup = () => {
    const query = name.trim();
    if (!query || lookup === "loading") return;
    setLookup("loading");
    setPicked(null);
    lookUpPlace(query)
      .then((found) => {
        setResults(found);
        setLookup("done");
      })
      .catch(() => {
        setResults([]);
        setLookup("error");
      });
  };

  const save = (choice: Picked) => {
    const placeName = (choice.kind === "lookup" ? choice.result.name : name).trim();
    if (!placeName || isSaving) return;
    setIsSaving(true);
    window.setTimeout(() => {
      const place = buildPlace(placeName, choice, text, moods);
      dispatch({
        type: "saveSharedPlace",
        place,
        listIds: lists,
        note: place.note ?? "",
        from: "Saved from a link",
      });
      onSaved({
        place,
        arrival: request.arrival,
        seconds: Math.max(0.1, (Date.now() - request.startedAt) / 1000),
      });
    }, 450);
  };

  const slipPlace: Place | null =
    picked && name.trim()
      ? buildPlace(picked.kind === "lookup" ? picked.result.name : name.trim(), picked, text, moods)
      : null;

  return (
    <BottomSheet title="Save from a link" className="link-sheet" onClose={onClose}>
      <label className="link-field">
        <span className="sr-only">Paste an Instagram link or caption</span>
        <textarea
          ref={fieldRef}
          value={text}
          rows={3}
          onChange={(event) => changeText(event.target.value)}
          placeholder="Paste an Instagram link or caption"
        />
      </label>
      <button className="link-paste-key" type="button" onClick={paste}>
        <ClipboardPaste size={16} aria-hidden="true" />
        Paste
      </button>

      {hasText && match && !notIt ? (
        <section className="link-result">
          <p className="link-verdict">Already in your places. Nice taste.</p>
          <SharePlaceSlip
            place={match}
            label="Already in your places"
            distanceUnit={state.preferences.distanceUnit}
          />
          <button className="primary-button" type="button" onClick={() => onOpenPlace(match.id)}>
            Open in app
          </button>
          <button className="secondary-button" type="button" onClick={() => setNotIt(true)}>
            Not it? Look it up
          </button>
        </section>
      ) : hasText && picked && slipPlace ? (
        <section className="link-result">
          <SharePlaceSlip
            place={slipPlace}
            label="Found it · New entry"
            distanceUnit={state.preferences.distanceUnit}
            showMoods={false}
          />
          <div className="link-mood-keys" aria-label="Moods">
            {moodOptions.map((mood) => {
              const on = moods.includes(mood);
              return (
                <button
                  key={mood}
                  className={on ? "picked" : ""}
                  type="button"
                  aria-pressed={on}
                  onClick={() =>
                    setMoods((current) =>
                      on ? current.filter((item) => item !== mood) : [...current, mood],
                    )
                  }
                >
                  {on && <Check size={12} strokeWidth={3} aria-hidden="true" />}
                  {mood}
                </button>
              );
            })}
          </div>
          <div className="share-option-keys link-list-key">
            <button
              className={showLists ? "active" : ""}
              type="button"
              onClick={() => setShowLists((current) => !current)}
            >
              Add to a list{lists.length > 0 ? ` (${lists.length})` : ""}
            </button>
          </div>
          {showLists && (
            <div className="link-lists">
              {state.lists.map((list) => {
                const on = lists.includes(list.id);
                return (
                  <button
                    key={list.id}
                    className={`sheet-pick-row ${on ? "picked" : ""}`}
                    type="button"
                    aria-pressed={on}
                    onClick={() =>
                      setLists((current) =>
                        on ? current.filter((id) => id !== list.id) : [...current, list.id],
                      )
                    }
                  >
                    <span>{list.name}</span>
                    {on && <Check size={15} strokeWidth={3} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          )}
          <button
            className="primary-button"
            type="button"
            onClick={() => save(picked)}
            disabled={isSaving}
          >
            {isSaving ? (
              <LoaderCircle className="spinner" size={20} aria-label="Saving place" />
            ) : (
              "Save"
            )}
          </button>
          <button
            className="secondary-button"
            type="button"
            onClick={() => setPicked(null)}
            disabled={isSaving}
          >
            Not it? Pick another
          </button>
        </section>
      ) : hasText ? (
        <section className="link-result">
          <label className="dish-name-field">
            <span>Place name</span>
            <input
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setNameTouched(true);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") runLookup();
              }}
              placeholder="What's it called?"
            />
          </label>
          <button
            className="primary-button"
            type="button"
            onClick={runLookup}
            disabled={!name.trim() || lookup === "loading"}
          >
            {lookup === "loading" ? (
              <LoaderCircle className="spinner" size={20} aria-label="Looking it up" />
            ) : (
              <>
                <Search size={17} aria-hidden="true" />
                Look it up
              </>
            )}
          </button>

          {lookup === "error" && (
            <div className="link-lookup-error">
              <p>Couldn't reach the lookup. Save it with just the name?</p>
              <button
                className="secondary-button"
                type="button"
                onClick={() => save({ kind: "name-only" })}
                disabled={isSaving || !name.trim()}
              >
                {isSaving ? (
                  <LoaderCircle className="spinner" size={20} aria-label="Saving place" />
                ) : (
                  "Save"
                )}
              </button>
            </div>
          )}

          {lookup === "done" && (
            <div className="link-lookup-results">
              {results.length === 0 && (
                <p className="empty-copy">Nothing by that name. Try it another way?</p>
              )}
              {results.map((result) => (
                <button
                  key={result.key}
                  className="off-map-row"
                  type="button"
                  onClick={() => setPicked({ kind: "lookup", result })}
                >
                  <span>
                    <strong>{result.name}</strong>
                    <small>
                      {[result.street, result.city].filter(Boolean).join(" · ") ||
                        "No street listed"}
                    </small>
                  </span>
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              ))}
              <button
                className="off-map-row link-none-row"
                type="button"
                onClick={() => setPicked({ kind: "name-only" })}
                disabled={!name.trim()}
              >
                <span>
                  <strong>None of these</strong>
                  <small>Save "{name.trim()}" as my own spot</small>
                </span>
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
          )}
        </section>
      ) : null}
    </BottomSheet>
  );
}

/** Lives at the app root so the saved toast outlasts the sheet. */
export default function SaveFromLink({
  request,
  onClose,
  onOpenPlace,
  onSaved,
}: {
  request: LinkRequest | null;
  onClose: () => void;
  onOpenPlace: (placeId: string) => void;
  onSaved?: (saved: LinkSaved) => void;
}) {
  const [toast, setToast] = useState<LinkSaved | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  return (
    <>
      {request && (
        <LinkSheet
          key={request.key}
          request={request}
          onClose={onClose}
          onOpenPlace={onOpenPlace}
          onSaved={(saved) => {
            onSaved?.(saved);
            setToast(saved);
            onClose();
          }}
        />
      )}
      {toast && (
        <div className="share-saved-toast" role="status">
          <span className="share-toast-stamp">
            <Check size={18} strokeWidth={3} aria-hidden="true" />
          </span>
          <strong>Saved. Future you says thanks.</strong>
          <small>in {toast.seconds.toFixed(1)} s</small>
        </div>
      )}
    </>
  );
}
