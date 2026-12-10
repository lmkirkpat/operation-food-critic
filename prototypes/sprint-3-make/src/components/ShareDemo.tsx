import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Image,
  LoaderCircle,
  MessageCircle,
  Search,
  Send,
  Sparkles,
} from "lucide-react";
import data from "../data/loadPlaces";
import { distanceLabel, usePlaces } from "../store/PlacesStore";
import type { Place } from "../store/types";
import BottomSheet from "./BottomSheet";
import SearchEverywhere from "./SearchEverywhere";

type ActivePost = "single" | "roundup";
type ShareSheet = "share" | "found" | "search" | "roundup" | null;

const singleDemo = data.shareDemo as unknown as {
  placeId: string;
  handle: string;
  caption: string;
  roundup: {
    handle: string;
    caption: string;
    placeIds: string[];
  };
};

function normalized(value: string | null | undefined) {
  return (value ?? "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase();
}

function FakePost({
  handle,
  caption,
  count,
  onSend,
}: {
  handle: string;
  caption: string;
  count?: number;
  onSend: () => void;
}) {
  return (
    <article className="fake-post">
      <header className="fake-post-user">
        <span className="fake-avatar" aria-hidden="true" />
        <strong>{handle}</strong>
        {count !== undefined && <small>{count} places</small>}
      </header>
      <div className="fake-post-image">
        <Image size={42} strokeWidth={1.5} aria-hidden="true" />
        {count !== undefined && <strong>{count} places</strong>}
      </div>
      <div className="fake-post-actions">
        <div>
          <button type="button" aria-label="Like demo post">
            <Heart size={23} aria-hidden="true" />
          </button>
          <button type="button" aria-label="Comment on demo post">
            <MessageCircle size={23} aria-hidden="true" />
          </button>
          <button type="button" aria-label="Share demo post" onClick={onSend}>
            <Send size={23} aria-hidden="true" />
          </button>
        </div>
        <button type="button" aria-label="Bookmark demo post">
          <Bookmark size={23} aria-hidden="true" />
        </button>
      </div>
      <p className="fake-caption">
        <strong>{handle}</strong> {caption}
      </p>
    </article>
  );
}

export function SharePlaceSlip({
  place,
  label,
  distanceUnit,
  showMoods = true,
}: {
  place: Place;
  label: string;
  distanceUnit: "miles" | "km";
  showMoods?: boolean;
}) {
  const { milesTo } = usePlaces();
  return (
    <article className="share-place-slip">
      <small>{label}</small>
      <strong>{place.name}</strong>
      <span>
        {[
          place.cuisine,
          place.city,
          distanceLabel(milesTo(place), distanceUnit),
        ]
          .filter(Boolean)
          .join(" · ")}
      </span>
      {showMoods && place.moods.length > 0 && (
        <div className="share-moods">
          {place.moods.slice(0, 2).map((mood) => (
            <span key={mood}>
              <Sparkles size={12} aria-hidden="true" />
              {mood}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}

function PlaceSearchSheet({
  onClose,
  onPick,
  onPickNew,
}: {
  onClose: () => void;
  onPick: (placeId: string) => void;
  /** R4: a looked-up place, not saved yet; the slip's Save saves it. */
  onPickNew: (place: Place) => void;
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const results = query.trim()
    ? data.places.filter((place) =>
        [place.name, place.cuisine, place.city, place.note].some((value) =>
          normalized(value).includes(normalized(query.trim())),
        ),
      )
    : [];

  return (
    <BottomSheet title="Pick another place" onClose={onClose}>
      <label className="sheet-search-field share-search-field">
        <Search size={17} aria-hidden="true" />
        <span className="sr-only">Search places</span>
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search places"
        />
      </label>
      <div className="match-search-results">
        {results.map((place) => (
          <button
            type="button"
            key={place.id}
            onClick={() => onPick(place.id)}
          >
            <span>
              <strong>{place.name}</strong>
              <small>
                {[place.cuisine, place.city].filter(Boolean).join(" · ")}
              </small>
            </span>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        ))}
      </div>
      <SearchEverywhere
        query={query}
        saveOnPick={false}
        className="search-everywhere-sheet-row"
        onAdded={onPickNew}
        onExisting={(place) => onPick(place.id)}
      />
    </BottomSheet>
  );
}

export default function ShareDemo({
  onBack,
  onOpenPlace,
}: {
  onBack: () => void;
  onOpenPlace: (placeId: string) => void;
}) {
  const { state, dispatch, placeById } = usePlaces();
  const [sheet, setSheet] = useState<ShareSheet>(null);
  const [activePost, setActivePost] = useState<ActivePost>("single");
  const [selectedPlaceId, setSelectedPlaceId] = useState(singleDemo.placeId);
  const [selectedLists, setSelectedLists] = useState<string[]>(["ig-food"]);
  const [note, setNote] = useState("");
  const [sendStartedAt, setSendStartedAt] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [savedSeconds, setSavedSeconds] = useState<number | null>(null);
  const [roundupResult, setRoundupResult] = useState(false);
  const [showListOptions, setShowListOptions] = useState(false);
  const [showNoteOption, setShowNoteOption] = useState(false);
  const [lookedUpPlace, setLookedUpPlace] = useState<Place | null>(null);
  const selectedPlace =
    placeById(selectedPlaceId) ??
    data.places.find((place) => place.id === selectedPlaceId) ??
    (lookedUpPlace?.id === selectedPlaceId ? lookedUpPlace : undefined);
  const alreadySaved = Boolean(placeById(selectedPlaceId));
  const roundupPlaces = useMemo(
    () =>
      singleDemo.roundup.placeIds
        .map((placeId) =>
          state.places.find((place) => place.id === placeId),
        )
        .filter((place): place is Place => Boolean(place)),
    [state.places],
  );

  const beginShare = (post: ActivePost) => {
    setActivePost(post);
    setSendStartedAt(Date.now());
    setRoundupResult(false);
    setShowListOptions(false);
    setShowNoteOption(false);
    if (post === "single") {
      setSelectedPlaceId(singleDemo.placeId);
      setSelectedLists(["ig-food"]);
      setNote("");
    }
    setSheet("share");
  };

  const saveSelected = (openAfter: boolean) => {
    if (!selectedPlace || isSaving) return;
    setIsSaving(true);
    window.setTimeout(() => {
      if (!placeById(selectedPlace.id)) {
        dispatch({
          type: "saveSharedPlace",
          place: selectedPlace,
          listIds: selectedLists,
          note,
          from: `Saved just now from ${singleDemo.handle}'s post`,
        });
      }
      const seconds = (Date.now() - (sendStartedAt ?? Date.now())) / 1000;
      setIsSaving(false);
      setSheet(null);
      if (openAfter) {
        onOpenPlace(selectedPlace.id);
      } else {
        setSavedSeconds(Math.max(0.1, seconds));
        window.setTimeout(() => setSavedSeconds(null), 3000);
      }
    }, 600);
  };

  return (
    <div className="share-demo">
      <header className="share-demo-nav">
        <button
          className="paper-back-button"
          type="button"
          onClick={onBack}
        >
          <ChevronLeft size={20} strokeWidth={2.25} aria-hidden="true" />
          Back
        </button>
        <span>Demo posts · not Instagram</span>
      </header>

      <FakePost
        handle={singleDemo.handle}
        caption={singleDemo.caption}
        onSend={() => beginShare("single")}
      />
      <div className="fake-post-divider" />
      <FakePost
        handle={singleDemo.roundup.handle}
        caption={singleDemo.roundup.caption}
        count={singleDemo.roundup.placeIds.length}
        onSend={() => beginShare("roundup")}
      />

      {sheet === "share" && (
        <BottomSheet
          title="Share"
          className="share-app-sheet"
          onClose={() => setSheet(null)}
        >
          <div className="ios-share-apps">
            {[
              { label: "Food Critic", dark: true },
              { label: "Messages", dark: false },
              { label: "Notes", dark: false },
              { label: "Mail", dark: false },
            ].map((app) => (
              <button
                type="button"
                key={app.label}
                onClick={() => {
                  if (app.dark) {
                    setSheet(activePost === "single" ? "found" : "roundup");
                  }
                }}
              >
                <span className={app.dark ? "dark" : ""}>
                  {app.dark ? (
                    <BookOpen size={24} strokeWidth={2.25} aria-hidden="true" />
                  ) : (
                    app.label.slice(0, 1)
                  )}
                </span>
                <small>{app.label}</small>
              </button>
            ))}
          </div>
        </BottomSheet>
      )}

      {sheet === "found" && selectedPlace && (
        <BottomSheet
          title={
            alreadySaved ? "Already in your places. Nice taste." : "Found it."
          }
          className="share-found-sheet"
          onClose={() => setSheet(null)}
        >
          {alreadySaved ? (
            <>
              <SharePlaceSlip
                place={selectedPlace}
                label="Already in your places"
                distanceUnit={state.preferences.distanceUnit}
              />
              <button
                className="primary-button share-open-only"
                type="button"
                onClick={() => onOpenPlace(selectedPlace.id)}
              >
                Open in app
              </button>
            </>
          ) : (
            <>
              <SharePlaceSlip
                place={selectedPlace}
                label="Found it · New entry"
                distanceUnit={state.preferences.distanceUnit}
              />

              <button
                className="primary-button share-save-button"
                type="button"
                onClick={() => saveSelected(false)}
                disabled={isSaving}
              >
                {isSaving ? (
                  <LoaderCircle
                    className="spinner"
                    size={20}
                    aria-label="Saving place"
                  />
                ) : (
                  "Save"
                )}
              </button>

              <div className="share-option-keys">
                <button
                  className={showListOptions ? "active" : ""}
                  type="button"
                  onClick={() => setShowListOptions((current) => !current)}
                >
                  Add to a list
                </button>
                <button
                  className={showNoteOption ? "active" : ""}
                  type="button"
                  onClick={() => setShowNoteOption((current) => !current)}
                >
                  Add a note
                </button>
              </div>

              <section className="share-options">
                {showListOptions && (
                  <div>
                    {state.lists.map((list) => {
                      const picked = selectedLists.includes(list.id);
                      return (
                        <button
                          className={`sheet-pick-row ${
                            picked ? "picked" : ""
                          }`}
                          type="button"
                          key={list.id}
                          onClick={() =>
                            setSelectedLists((current) =>
                              current.includes(list.id)
                                ? current.filter((id) => id !== list.id)
                                : [...current, list.id],
                            )
                          }
                        >
                          <span>{list.name}</span>
                          {picked && (
                            <Check
                              size={15}
                              strokeWidth={3}
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
                {showNoteOption && (
                  <label>
                    <textarea
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                      placeholder="Why are you saving this?"
                      rows={3}
                    />
                  </label>
                )}
              </section>

              <div className="share-found-actions">
                <button
                  className="secondary-button"
                  type="button"
                  onClick={() => setSheet("search")}
                >
                  Not it? Pick another
                </button>
                <button
                  className="secondary-button"
                  type="button"
                  onClick={() => saveSelected(true)}
                  disabled={isSaving}
                >
                  Open in app
                </button>
              </div>
            </>
          )}
        </BottomSheet>
      )}

      {sheet === "search" && (
        <PlaceSearchSheet
          onClose={() => setSheet("found")}
          onPick={(placeId) => {
            const place =
              placeById(placeId) ??
              data.places.find((candidate) => candidate.id === placeId);
            setSelectedPlaceId(placeId);
            setSelectedLists(place?.lists ?? []);
            setNote("");
            setSheet("found");
          }}
          onPickNew={(place) => {
            setLookedUpPlace(place);
            setSelectedPlaceId(place.id);
            setSelectedLists([]);
            setNote("");
            setSheet("found");
          }}
        />
      )}

      {sheet === "roundup" && (
        <BottomSheet
          title={`This post has ${singleDemo.roundup.placeIds.length} spots`}
          className="share-roundup-sheet"
          onClose={() => setSheet(null)}
        >
          <div className="roundup-place-list">
            {roundupPlaces.map((place) => (
              <div className="roundup-slip-row" key={place.id}>
                <SharePlaceSlip
                  place={place}
                  label="Found it · In your places"
                  distanceUnit={state.preferences.distanceUnit}
                  showMoods={false}
                />
                <span className="roundup-added-key">
                  <Check size={13} strokeWidth={3} aria-hidden="true" />
                  Added
                </span>
              </div>
            ))}
          </div>
          {roundupResult ? (
            <p className="roundup-result">
              All 11 were already in. You’re thorough.
            </p>
          ) : (
            <button
              className="primary-button roundup-save-button"
              type="button"
              disabled={isSaving}
              onClick={() => {
                setIsSaving(true);
                window.setTimeout(() => {
                  setIsSaving(false);
                  setRoundupResult(true);
                }, 600);
              }}
            >
              {isSaving ? (
                <LoaderCircle
                  className="spinner"
                  size={20}
                  aria-label="Checking places"
                />
              ) : (
                "Save all"
              )}
            </button>
          )}
        </BottomSheet>
      )}

      {savedSeconds !== null && (
        <div className="share-saved-toast" role="status">
          <span className="share-toast-stamp">
            <Check size={18} strokeWidth={3} aria-hidden="true" />
          </span>
          <strong>Saved. Future you says thanks.</strong>
          <small>in {savedSeconds.toFixed(1)} s</small>
        </div>
      )}
    </div>
  );
}
