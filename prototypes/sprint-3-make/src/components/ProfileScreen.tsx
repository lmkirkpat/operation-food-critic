import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  LoaderCircle,
  Mail,
} from "lucide-react";
import data from "../data/loadPlaces";
import { usePlaces } from "../store/PlacesStore";
import type { Source } from "../store/types";
import AppToast from "./AppToast";
import BottomSheet from "./BottomSheet";
import StatStrip from "./shared/StatStrip";

function SourceSheet({
  source,
  onClose,
  onInstagramDemo,
}: {
  source: Source;
  onClose: () => void;
  onInstagramDemo: () => void;
}) {
  const { dispatch } = usePlaces();
  const [isImporting, setIsImporting] = useState(false);
  const [showImportToast, setShowImportToast] = useState(false);

  const importAgain = () => {
    if (isImporting) return;
    setIsImporting(true);
    window.setTimeout(() => {
      setIsImporting(false);
      setShowImportToast(true);
      window.setTimeout(() => setShowImportToast(false), 2400);
    }, 600);
  };

  return (
    <>
      <BottomSheet title={source.label ?? source.name} onClose={onClose}>
        {source.connected && (
          <button
            className={`profile-sheet-row ${isImporting ? "loading" : ""}`}
            type="button"
            onClick={importAgain}
            disabled={isImporting}
          >
            {isImporting ? (
              <LoaderCircle
                className="spinner"
                size={18}
                aria-label="Importing"
              />
            ) : (
              <>
                <span>Import again</span>
                <ChevronRight size={17} aria-hidden="true" />
              </>
            )}
          </button>
        )}
        {source.name === "Instagram" && (
          <button
            className="profile-sheet-row"
            type="button"
            onClick={onInstagramDemo}
          >
            <span>Save from Instagram in one tap</span>
            <ChevronRight size={17} aria-hidden="true" />
          </button>
        )}
        <button
          className="profile-sheet-row"
          type="button"
          onClick={() =>
            dispatch({
              type: "toggleSourceConnection",
              sourceName: source.name,
            })
          }
        >
          <span>{source.connected ? "Disconnect" : "Connect"}</span>
          <ChevronRight size={17} aria-hidden="true" />
        </button>
      </BottomSheet>
      {showImportToast && (
        <AppToast message="On it. We'll ping you when it lands." />
      )}
    </>
  );
}

function MoodsSheet({ onClose }: { onClose: () => void }) {
  const { state, dispatch } = usePlaces();
  const [makingMood, setMakingMood] = useState(false);
  const [name, setName] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (makingMood) inputRef.current?.focus();
  }, [makingMood]);

  const addMood = () => {
    if (!name.trim()) return;
    dispatch({ type: "addMood", mood: name });
    setName("");
    setMakingMood(false);
  };

  return (
    <BottomSheet
      title="My moods"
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
      <div className="profile-mood-list">
        {state.moods.map((mood) => (
          <div key={mood}>{mood}</div>
        ))}
      </div>
      {makingMood ? (
        <label className="dish-name-field custom-mood-field">
          <span>New mood</span>
          <input
            ref={inputRef}
            value={name}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") addMood();
            }}
            placeholder="Post-hike feast"
          />
          <button
            className="secondary-button"
            type="button"
            onClick={addMood}
            disabled={!name.trim()}
          >
            Add mood
          </button>
        </label>
      ) : (
        <button
          className="sheet-new-list-row"
          type="button"
          onClick={() => setMakingMood(true)}
        >
          + Make your own mood
        </button>
      )}
    </BottomSheet>
  );
}

export default function ProfileScreen({
  onBack,
  onInstagramDemo,
  onStartOver,
  onResetDemo,
}: {
  onBack: () => void;
  onInstagramDemo: () => void;
  onStartOver: () => void;
  onResetDemo: () => void;
}) {
  const { state, dispatch } = usePlaces();
  const [selectedSource, setSelectedSource] = useState<string | null>(null);
  const [showMoods, setShowMoods] = useState(false);
  const [showStartOver, setShowStartOver] = useState(false);
  const [showFeedbackToast, setShowFeedbackToast] = useState(false);
  const source = state.sources.find(
    (candidate) => candidate.name === selectedSource,
  );
  const stats = {
    places: state.places.length,
    visits: state.visits.length,
    dishes: state.visits.reduce(
      (count, visit) =>
        count +
        visit.dishes.filter((dish) => dish.verdict !== null).length,
      0,
    ),
    cities: new Set(
      state.places
        .map((place) => place.city)
        .filter((city): city is string => Boolean(city)),
    ).size,
  };

  const exportCsv = () => {
    const escape = (value: string | number | null | undefined) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;
    const rows = [
      ["Name", "Cuisine", "City", "Address", "Note", "Lists"],
      ...state.places.map((place) => [
        place.name,
        place.cuisine,
        place.city ?? "",
        place.address,
        place.note ?? "",
        place.lists
          .map(
            (listId) =>
              state.lists.find((list) => list.id === listId)?.name ?? listId,
          )
          .join("; "),
      ]),
    ];
    const csv = rows.map((row) => row.map(escape).join(",")).join("\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "operation-food-critic-places.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="screen-content profile-screen">
      <button className="paper-back-button" type="button" onClick={onBack}>
        <ChevronLeft size={20} strokeWidth={2.25} aria-hidden="true" />
        Back
      </button>
      <p className="eyebrow">Your account</p>
      <h1>You</h1>
      <p className="profile-intro">
        Saving places since Oct 2026. Eating at them, slowly.
      </p>

      <StatStrip
        items={[
          { value: stats.places, label: "Places saved" },
          { value: stats.visits, label: "Visits" },
          { value: stats.dishes, label: "Dishes rated" },
          { value: stats.cities, label: "Cities" },
        ]}
      />

      <section className="profile-section">
        <p className="eyebrow">My sources</p>
        <div className="profile-rows">
          {state.sources.map((item) => {
            const count = data.places.filter((place) =>
              place.src.includes(item.name),
            ).length;
            return (
              <button
                className="profile-row"
                type="button"
                key={item.name}
                onClick={() => setSelectedSource(item.name)}
              >
                <span>
                  <strong>{item.label ?? item.name}</strong>
                  <small>
                    {item.connected
                      ? `Connected · ${count} places${
                          item.lastImport
                            ? ` · last import ${item.lastImport}`
                            : ""
                        }`
                      : "Not connected. Tap to hook it up."}
                  </small>
                </span>
                <span
                  className={`switch ${item.connected ? "on" : "off"}`}
                  aria-hidden="true"
                >
                  <span />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="profile-section">
        <p className="eyebrow">Preferences</p>
        <div className="profile-preferences">
          <button
            className="preference-row"
            type="button"
            onClick={() =>
              dispatch({
                type: "setLocationEnabled",
                enabled: !state.preferences.locationEnabled,
              })
            }
          >
            <span>Location</span>
            <span
              className={`switch ${
                state.preferences.locationEnabled ? "on" : "off"
              }`}
            >
              <span />
            </span>
          </button>

          <div className="preference-row">
            <span>Distance</span>
            <div className="mini-segmented">
              {(["miles", "km"] as const).map((unit) => {
                const picked = state.preferences.distanceUnit === unit;
                return (
                  <button
                    className={picked ? "picked" : ""}
                    type="button"
                    key={unit}
                    onClick={() =>
                      dispatch({ type: "setDistanceUnit", unit })
                    }
                  >
                    {picked && (
                      <Check size={12} strokeWidth={3} aria-hidden="true" />
                    )}
                    {unit === "miles" ? "Miles" : "Km"}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="preference-row">
            <span>Guidebook opens on</span>
            <div className="mini-segmented">
              {(["newest", "top"] as const).map((view) => {
                const picked = state.preferences.guidebookOpensOn === view;
                return (
                  <button
                    className={picked ? "picked" : ""}
                    type="button"
                    key={view}
                    onClick={() =>
                      dispatch({ type: "setGuidebookOpensOn", view })
                    }
                  >
                    {picked && (
                      <Check size={12} strokeWidth={3} aria-hidden="true" />
                    )}
                    {view === "newest" ? "Newest" : "Top rated"}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            className="preference-row"
            type="button"
            onClick={() =>
              dispatch({
                type: "setGuessedMoods",
                enabled: !state.preferences.guessedMoods,
              })
            }
          >
            <span>Guessed moods</span>
            <span
              className={`switch ${
                state.preferences.guessedMoods ? "on" : "off"
              }`}
            >
              <span />
            </span>
          </button>
        </div>
      </section>

      <section className="profile-section">
        <button
          className="profile-action-row"
          type="button"
          onClick={() => setShowMoods(true)}
        >
          <span>My moods</span>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
        <button className="profile-action-row" type="button" onClick={exportCsv}>
          <span>
            <Download size={17} aria-hidden="true" />
            Export my places (CSV)
          </span>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
        <button
          className="profile-action-row"
          type="button"
          onClick={() => {
            setShowFeedbackToast(true);
            window.setTimeout(() => setShowFeedbackToast(false), 2200);
          }}
        >
          <span>
            <Mail size={17} aria-hidden="true" />
            Send feedback
          </span>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
        <button
          className="profile-action-row danger-action"
          type="button"
          onClick={() => setShowStartOver(true)}
        >
          <span>Start over</span>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </section>

      <button className="reset-demo-button" type="button" onClick={onResetDemo}>
        Reset demo
      </button>

      {source && (
        <SourceSheet
          source={source}
          onClose={() => setSelectedSource(null)}
          onInstagramDemo={onInstagramDemo}
        />
      )}
      {showMoods && <MoodsSheet onClose={() => setShowMoods(false)} />}
      {showStartOver && (
        <BottomSheet
          title="Start over?"
          onClose={() => setShowStartOver(false)}
        >
          <div className="start-over-actions">
            <button
              className="secondary-button"
              type="button"
              onClick={() => setShowStartOver(false)}
            >
              Cancel, keep everything
            </button>
            <button
              className="secondary-button danger-confirm"
              type="button"
              onClick={onStartOver}
            >
              Yes, delete everything
            </button>
          </div>
        </BottomSheet>
      )}
      {showFeedbackToast && (
        <AppToast message="Would open your mail app." />
      )}
    </div>
  );
}
