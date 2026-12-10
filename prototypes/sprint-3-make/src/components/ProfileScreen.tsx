import { useEffect, useRef, useState } from "react";
import {
  ArchiveRestore,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  HardDriveDownload,
  LoaderCircle,
  Mail,
  Timer,
} from "lucide-react";
import data from "../data/loadPlaces";
import {
  backupFileName,
  buildBackup,
  downloadJson,
  importBackupPhotos,
} from "../store/backup";
import { FULL_NOTICE, usePlaces } from "../store/PlacesStore";
import { parseBackup } from "../store/saved";
import type { AppMode } from "../store/mode";
import type { Capture, SavedState, Source } from "../store/types";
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

const arrivalLabels: Record<Capture["arrival"], string> = {
  paste: "Pasted",
  shortcut: "iPhone Shortcut",
  android: "Android share",
};

function median(values: number[]): number {
  const sorted = [...values].sort((first, second) => first - second);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
}

function captureSummary(captures: Capture[]): string {
  if (captures.length === 0) {
    return "No saves from a link yet. Instagram's own save takes about 2 s.";
  }
  const count = captures.length;
  return `Median ${Math.round(median(captures.map((capture) => capture.seconds)))} s over ${count} ${
    count === 1 ? "save" : "saves"
  }. Instagram's own save takes about 2.`;
}

function captureDate(date: string) {
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("en-GB", { month: "short", day: "numeric" });
}

function CaptureTimesSheet({
  captures,
  onClose,
}: {
  captures: Capture[];
  onClose: () => void;
}) {
  return (
    <BottomSheet title="Capture times" onClose={onClose}>
      <p className="draft-sheet-copy">{captureSummary(captures)}</p>
      <div className="capture-list">
        {[...captures].reverse().map((capture, index) => (
          <div className="capture-row" key={`${capture.placeId}-${index}`}>
            <span>
              <strong>{capture.placeName}</strong>
              <small>
                {arrivalLabels[capture.arrival]} · {captureDate(capture.date)}
              </small>
            </span>
            <b>{capture.seconds.toFixed(1)} s</b>
          </div>
        ))}
      </div>
    </BottomSheet>
  );
}

function StartRealSheet({
  onClose,
  onStarted,
}: {
  onClose: () => void;
  onStarted: () => void;
}) {
  const { startReal } = usePlaces();
  const [isStarting, setIsStarting] = useState(false);

  return (
    <BottomSheet
      title="Go real?"
      onClose={onClose}
      footer={
        <div className="start-over-actions real-start-actions">
          <button
            className="primary-button"
            type="button"
            disabled={isStarting}
            onClick={() => {
              if (isStarting) return;
              setIsStarting(true);
              window.setTimeout(() => {
                startReal();
                onStarted();
              }, 450);
            }}
          >
            {isStarting ? (
              <LoaderCircle
                className="spinner"
                size={20}
                aria-label="Starting Real mode"
              />
            ) : (
              "Start with my places"
            )}
          </button>
          <button
            className="secondary-button"
            type="button"
            onClick={onClose}
            disabled={isStarting}
          >
            Not yet
          </button>
        </div>
      }
    >
      <p className="draft-sheet-copy">
        Real mode keeps what you log on this phone, and uses your clock and
        location.
      </p>
    </BottomSheet>
  );
}

export default function ProfileScreen({
  onBack,
  onModeChanged,
  onInstagramDemo,
  onStartOver,
  onResetDemo,
}: {
  onBack: () => void;
  onModeChanged: (mode: AppMode, tab?: "find" | "guidebook") => void;
  onInstagramDemo: () => void;
  onStartOver: () => void;
  onResetDemo: () => void;
}) {
  const {
    state,
    dispatch,
    mode,
    switchToDemo,
    switchToReal,
    restoreBackup,
    setLocationPreference,
    showNotice,
  } = usePlaces();
  const [showStartReal, setShowStartReal] = useState(false);
  const [showCaptures, setShowCaptures] = useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [pendingRestore, setPendingRestore] = useState<SavedState | null>(
    null,
  );
  const [isRestoring, setIsRestoring] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const restoreInputRef = useRef<HTMLInputElement>(null);

  const flashToast = (message: string) => {
    setToast(message);
    window.setTimeout(
      () => setToast((current) => (current === message ? null : current)),
      2600,
    );
  };

  const backUp = () => {
    if (isBackingUp) return;
    setIsBackingUp(true);
    const startedAt = Date.now();
    buildBackup(state, mode)
      .then((backup) => {
        downloadJson(backup, backupFileName());
      })
      .catch(() => flashToast("Couldn't build the backup. Try again?"))
      .finally(() => {
        // Keep the spinner up long enough to read as "working".
        const wait = Math.max(0, 450 - (Date.now() - startedAt));
        window.setTimeout(() => setIsBackingUp(false), wait);
      });
  };

  const readRestoreFile = (file: File | undefined) => {
    if (!file) return;
    file
      .text()
      .then((text) => {
        const backup = parseBackup(text);
        if (backup) setPendingRestore(backup);
        else flashToast("That file isn't a Food Critic backup.");
      })
      .catch(() => flashToast("That file isn't a Food Critic backup."));
  };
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
        <p className="eyebrow">Mode</p>
        <div className="profile-preferences">
          <div className="preference-row mode-row">
            <span className="mode-row-copy">
              <span>{mode === "real" ? "Real" : "Demo"}</span>
              <small>
                {mode === "real"
                  ? "Yours. Kept on this phone."
                  : "Sample data. Resets on reload."}
              </small>
            </span>
            <div className="mini-segmented" aria-label="Mode">
              {(["demo", "real"] as const).map((option) => {
                const picked = mode === option;
                return (
                  <button
                    className={picked ? "picked" : ""}
                    type="button"
                    key={option}
                    aria-pressed={picked}
                    onClick={() => {
                      if (picked) return;
                      if (option === "demo") {
                        switchToDemo();
                        onModeChanged("demo");
                      } else if (switchToReal()) {
                        onModeChanged("real");
                      } else {
                        setShowStartReal(true);
                      }
                    }}
                  >
                    {picked && (
                      <Check size={12} strokeWidth={3} aria-hidden="true" />
                    )}
                    {option === "demo" ? "Demo" : "Real"}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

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
                      ? `Connected · ${count} ${count === 1 ? "place" : "places"}${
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
              // Demo: just the preference. Real: on asks the browser again.
              setLocationPreference(!state.preferences.locationEnabled)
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
            <span>Map</span>
            <div className="mini-segmented">
              {(["streets", "drawn"] as const).map((mapStyle) => {
                const picked = state.preferences.mapStyle === mapStyle;
                return (
                  <button
                    className={picked ? "picked" : ""}
                    type="button"
                    key={mapStyle}
                    aria-pressed={picked}
                    onClick={() => dispatch({ type: "setMapStyle", mapStyle })}
                  >
                    {picked && (
                      <Check size={12} strokeWidth={3} aria-hidden="true" />
                    )}
                    {mapStyle === "streets" ? "Real streets" : "Drawn"}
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

      {mode === "real" && (
        <section className="profile-section">
          <p className="eyebrow">Saving from links</p>
          <div className="profile-rows">
            <button
              className="profile-row"
              type="button"
              onClick={() => setShowCaptures(true)}
            >
              <span>
                <strong>
                  <Timer size={14} aria-hidden="true" /> Capture times
                </strong>
                <small>{captureSummary(state.captures)}</small>
              </span>
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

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
          onClick={backUp}
          disabled={isBackingUp}
          aria-busy={isBackingUp}
        >
          <span>
            <HardDriveDownload size={17} aria-hidden="true" />
            Back up my guidebook
          </span>
          {isBackingUp ? (
            <LoaderCircle
              className="spinner"
              size={18}
              aria-label="Building backup"
            />
          ) : (
            <ChevronRight size={18} aria-hidden="true" />
          )}
        </button>
        <button
          className="profile-action-row"
          type="button"
          onClick={() => restoreInputRef.current?.click()}
        >
          <span>
            <ArchiveRestore size={17} aria-hidden="true" />
            Restore a backup
          </span>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
        <input
          ref={restoreInputRef}
          className="sr-only"
          type="file"
          accept=".json,application/json"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => {
            readRestoreFile(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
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

      {mode === "demo" && (
        <button
          className="reset-demo-button"
          type="button"
          onClick={onResetDemo}
        >
          Reset demo
        </button>
      )}

      {showCaptures && (
        <CaptureTimesSheet
          captures={state.captures}
          onClose={() => setShowCaptures(false)}
        />
      )}
      {showStartReal && (
        <StartRealSheet
          onClose={() => setShowStartReal(false)}
          onStarted={() => onModeChanged("real")}
        />
      )}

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
      {pendingRestore && (
        <BottomSheet
          title="Restore this backup?"
          onClose={() => {
            if (!isRestoring) setPendingRestore(null);
          }}
        >
          <p className="draft-sheet-copy">
            Replace what's here with this backup? It has{" "}
            {pendingRestore.places.length}{" "}
            {pendingRestore.places.length === 1 ? "place" : "places"} and{" "}
            {pendingRestore.visits.length}{" "}
            {pendingRestore.visits.length === 1 ? "visit" : "visits"}.
          </p>
          <div className="start-over-actions">
            <button
              className="secondary-button"
              type="button"
              disabled={isRestoring}
              onClick={() => setPendingRestore(null)}
            >
              Cancel, keep what's here
            </button>
            <button
              className="secondary-button danger-confirm"
              type="button"
              disabled={isRestoring}
              onClick={() => {
                if (isRestoring) return;
                setIsRestoring(true);
                const backup = pendingRestore;
                // Photos go in first, so the restored visits can show them.
                importBackupPhotos(backup)
                  .then(() => {
                    restoreBackup(backup);
                    onModeChanged("real", "guidebook");
                  })
                  .catch(() => {
                    setIsRestoring(false);
                    setPendingRestore(null);
                    showNotice(FULL_NOTICE);
                  });
              }}
            >
              {isRestoring ? (
                <LoaderCircle
                  className="spinner"
                  size={20}
                  aria-label="Restoring backup"
                />
              ) : (
                "Replace it"
              )}
            </button>
          </div>
        </BottomSheet>
      )}
      {toast && <AppToast message={toast} />}
      {showFeedbackToast && (
        <AppToast message="Would open your mail app." />
      )}
    </div>
  );
}
