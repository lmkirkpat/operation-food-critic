import { useEffect, useState } from "react";
import {
  Battery,
  BookOpen,
  List,
  Plus,
  Search,
  Signal,
  Wifi,
  type LucideIcon,
} from "lucide-react";
import FindScreen from "./components/FindScreen";
import GuidebookScreen from "./components/GuidebookScreen";
import ListsScreen from "./components/ListsScreen";
import LogScreen from "./components/LogScreen";
import Onboarding, {
  type OnboardingStage,
} from "./components/Onboarding";
import PlacePage from "./components/PlacePage";
import ProfileScreen from "./components/ProfileScreen";
import SaveFromLink, { type LinkRequest } from "./components/SaveFromLink";
import ShareDemo from "./components/ShareDemo";
import data from "./data/loadPlaces";
import { localDateString, statusBarTime } from "./store/clock";
import {
  clearIncomingShare,
  readIncomingShare,
} from "./store/incomingShare";
import { usePlaces } from "./store/PlacesStore";
import type { AppMode } from "./store/mode";

type TabId = "find" | "lists" | "log" | "guidebook";
type Screen =
  | { type: "tab"; tab: TabId }
  | { type: "profile"; from: TabId }
  | { type: "place"; placeId: string; from: TabId }
  | { type: "share"; from: TabId };

interface ImportJob {
  placeIds: string[];
  startedAt: number;
  progress: number;
}

const tabs: Array<{
  id: TabId;
  label: string;
  title: string;
  icon: LucideIcon;
}> = [
  { id: "find", label: "Find", title: "What do I feel like?", icon: Search },
  { id: "lists", label: "Lists", title: "Lists", icon: List },
  { id: "log", label: "Log", title: "Log a visit", icon: Plus },
  {
    id: "guidebook",
    label: "Guidebook",
    title: "Guidebook",
    icon: BookOpen,
  },
];

function StatusBar() {
  // Re-renders each minute in Real mode via the store's clockTick.
  usePlaces();
  return (
    <div className="status-bar" aria-label="Phone status bar">
      <span>{statusBarTime()}</span>
      <div className="status-icons" aria-hidden="true">
        <Signal size={14} strokeWidth={2.5} />
        <Wifi size={15} strokeWidth={2.5} />
        <Battery size={18} strokeWidth={2.5} />
      </div>
    </div>
  );
}

function NoticeToast({ onOpenProfile }: { onOpenProfile: () => void }) {
  const { notice, dismissNotice } = usePlaces();
  if (!notice) return null;
  if (notice.action === "profile") {
    return (
      <button
        key={notice.id}
        className="app-toast app-toast-action"
        type="button"
        onClick={() => {
          dismissNotice();
          onOpenProfile();
        }}
      >
        {notice.message}
      </button>
    );
  }
  return (
    <div key={notice.id} className="app-toast" role="status">
      {notice.message}
    </div>
  );
}

/** The sources ticked when "Where do your saves live?" first opens. */
function defaultSources() {
  return new Set(
    data.sources.filter((source) => source.on).map((source) => source.name),
  );
}

function App() {
  const { state, dispatch, mode, restartReal } = usePlaces();
  // A share arriving by URL opens Find with Save from a link already open.
  const [launchShare] = useState(readIncomingShare);
  const initialHash = window.location.hash.toLocaleLowerCase();
  const deepLinked = ["#find", "#log", "#guidebook", "#share"].includes(
    initialHash,
  );
  const [launchStage, setLaunchStage] = useState<
    OnboardingStage | "app"
  >(deepLinked || launchShare || mode === "real" ? "app" : "welcome");
  const [selectedSources, setSelectedSources] = useState(defaultSources);
  const [importJob, setImportJob] = useState<ImportJob | null>(null);
  const [previousTab, setPreviousTab] = useState<TabId>("find");
  const [initialLogPlaceId, setInitialLogPlaceId] = useState<string | null>(
    null,
  );
  const [selectedGuidebookVisitId, setSelectedGuidebookVisitId] = useState<
    string | null
  >(null);
  const [editingVisitId, setEditingVisitId] = useState<string | null>(null);
  const [selectedListId, setSelectedListId] = useState<string | null>(null);
  const [linkRequest, setLinkRequest] = useState<LinkRequest | null>(() =>
    launchShare
      ? {
          key: 1,
          text: launchShare.text,
          arrival: launchShare.arrival,
          // Timed from the page load, since the share is why it loaded.
          startedAt: Math.round(performance.timeOrigin),
        }
      : null,
  );

  useEffect(() => {
    if (launchShare) clearIncomingShare();
    const onHashChange = () => {
      const share = readIncomingShare();
      if (!share) return;
      clearIncomingShare();
      setLaunchStage("app");
      setScreenStack([{ type: "tab", tab: "find" }]);
      setLinkRequest({
        key: Date.now(),
        text: share.text,
        arrival: share.arrival,
        startedAt: Date.now(),
      });
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [launchShare]);
  const [screenStack, setScreenStack] = useState<Screen[]>(() => {
    if (initialHash === "#log") return [{ type: "tab", tab: "log" }];
    if (initialHash === "#guidebook") {
      return [{ type: "tab", tab: "guidebook" }];
    }
    if (initialHash === "#share") return [{ type: "share", from: "find" }];
    return [{ type: "tab", tab: "find" }];
  });

  useEffect(() => {
    if (!importJob) return;

    const updateImport = () => {
      const ratio = Math.min(1, (Date.now() - importJob.startedAt) / 4000);
      const progress = Math.min(
        importJob.placeIds.length,
        Math.floor(importJob.placeIds.length * ratio),
      );
      setImportJob((current) =>
        current ? { ...current, progress } : current,
      );
      dispatch({
        type: "setImportedPlaceIds",
        placeIds: importJob.placeIds.slice(0, progress),
      });

      if (ratio >= 1) {
        if (launchStage === "pulling") setLaunchStage("fuzzy");
        else setImportJob(null);
      }
    };

    updateImport();
    const interval = window.setInterval(updateImport, 80);
    return () => window.clearInterval(interval);
  }, [dispatch, importJob?.startedAt, launchStage]);

  const currentScreen = screenStack[screenStack.length - 1];
  const activeTab =
    currentScreen.type === "tab" ? currentScreen.tab : currentScreen.from;
  const activeTabDetails = tabs.find((tab) => tab.id === activeTab) ?? tabs[0];
  const canOpenProfile =
    currentScreen.type === "tab" &&
    (currentScreen.tab === "find" || currentScreen.tab === "guidebook");

  const selectTab = (tab: TabId) => {
    if (tab === "log" && activeTab !== "log") {
      setPreviousTab(activeTab);
      setInitialLogPlaceId(null);
    } else if (tab !== "log") {
      setPreviousTab(tab);
    }
    if (tab === "guidebook") setSelectedGuidebookVisitId(null);
    if (tab === "lists") setSelectedListId(null);
    setScreenStack([{ type: "tab", tab }]);
  };

  const openProfile = () => {
    if (currentScreen.type !== "tab") return;
    setScreenStack((stack) => [
      ...stack,
      { type: "profile", from: currentScreen.tab },
    ]);
  };

  const openProfileFrom = (tab: TabId) => {
    setScreenStack([
      { type: "tab", tab },
      { type: "profile", from: tab },
    ]);
  };

  /** After a mode switch, the other mode's ids mean nothing: reset to Find. */
  const afterModeChange = (next: AppMode, tab: TabId = "find") => {
    setImportJob(null);
    setSelectedGuidebookVisitId(null);
    setSelectedListId(null);
    setInitialLogPlaceId(null);
    setEditingVisitId(null);
    setLaunchStage("app");
    setPreviousTab(tab);
    if (next === "real" || tab !== "find") {
      setScreenStack([{ type: "tab", tab }]);
    }
  };

  const openPlace = (placeId: string) => {
    setScreenStack((stack) => [
      ...stack,
      { type: "place", placeId, from: activeTab },
    ]);
  };

  const logPlace = (placeId: string) => {
    setPreviousTab(activeTab);
    setInitialLogPlaceId(placeId);
    setScreenStack([{ type: "tab", tab: "log" }]);
  };

  const returnFromLog = () => {
    if (editingVisitId) {
      setEditingVisitId(null);
      setInitialLogPlaceId(null);
      setScreenStack([{ type: "tab", tab: "guidebook" }]);
      return;
    }
    if (initialLogPlaceId) {
      setScreenStack([
        { type: "tab", tab: previousTab },
        { type: "place", placeId: initialLogPlaceId, from: previousTab },
      ]);
      setInitialLogPlaceId(null);
      return;
    }
    selectTab("find");
  };

  const editVisit = (visitId: string, placeId: string) => {
    setPreviousTab("guidebook");
    setSelectedGuidebookVisitId(visitId);
    setEditingVisitId(visitId);
    setInitialLogPlaceId(placeId);
    setScreenStack([{ type: "tab", tab: "log" }]);
  };

  const goBack = () => {
    setScreenStack((stack) => (stack.length > 1 ? stack.slice(0, -1) : stack));
  };

  const startImport = () => {
    const placeIds = data.places
      .filter(
        (place) =>
          place.share !== 1 &&
          place.src.some((source) => selectedSources.has(source)),
      )
      .map((place) => place.id);
    dispatch({ type: "setImportedPlaceIds", placeIds: [] });
    // R2: only what was ticked shows as connected. Demo keeps its fixed date.
    dispatch({
      type: "connectSources",
      sourceNames: [...selectedSources],
      lastImport:
        mode === "real"
          ? new Date().toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })
          : "Nov 2",
    });
    setImportJob({
      placeIds,
      progress: 0,
      startedAt: Date.now(),
    });
    setLaunchStage("pulling");
  };

  const openFindApp = () => {
    setLaunchStage("app");
    setScreenStack([{ type: "tab", tab: "find" }]);
  };

  if (launchStage !== "app") {
    return (
      <main className="app-page">
        <section
          className="phone-frame onboarding-frame"
          aria-label="Operation Food Critic onboarding"
        >
          <StatusBar />
          <div className="screen-scroll">
            <Onboarding
              stage={launchStage}
              selectedSources={selectedSources}
              progress={importJob?.progress ?? 0}
              target={importJob?.placeIds.length ?? 0}
              onBringSaves={() => setLaunchStage("sources")}
              onStartEmpty={() => {
                dispatch({ type: "startEmpty" });
                openFindApp();
              }}
              onToggleSource={(name) =>
                setSelectedSources((current) => {
                  const next = new Set(current);
                  if (next.has(name)) next.delete(name);
                  else next.add(name);
                  return next;
                })
              }
              onPull={startImport}
              onBackground={openFindApp}
              onFinish={openFindApp}
            />
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="app-page">
      <section
        className={`phone-frame ${
          currentScreen.type === "share" ? "share-frame" : ""
        }`}
        data-place-count={state.places.length}
        data-visit-count={state.visits.length}
        aria-label="Operation Food Critic"
      >
        <StatusBar />

        <div className="screen-scroll">
          {currentScreen.type === "share" ? (
            <ShareDemo
              onBack={() => {
                window.history.replaceState(null, "", "#find");
                if (screenStack.length > 1) goBack();
                else setScreenStack([{ type: "tab", tab: "find" }]);
              }}
              onOpenPlace={(placeId) => {
                window.history.replaceState(null, "", "#find");
                setScreenStack([
                  { type: "tab", tab: "find" },
                  { type: "place", placeId, from: "find" },
                ]);
              }}
            />
          ) : currentScreen.type === "profile" ? (
            <ProfileScreen
              onBack={goBack}
              onModeChanged={(next, tab) => afterModeChange(next, tab)}
              onInstagramDemo={() => {
                window.history.replaceState(null, "", "#share");
                setScreenStack((stack) => [
                  ...stack,
                  { type: "share", from: activeTab },
                ]);
              }}
              onStartOver={() => {
                if (mode === "real") {
                  restartReal();
                  afterModeChange("real");
                  return;
                }
                dispatch({ type: "startEmpty" });
                window.history.replaceState(
                  null,
                  "",
                  `${window.location.pathname}${window.location.search}`,
                );
                setLaunchStage("welcome");
                setScreenStack([{ type: "tab", tab: "find" }]);
              }}
              onResetDemo={() => {
                dispatch({ type: "resetSeed" });
                window.history.replaceState(
                  null,
                  "",
                  `${window.location.pathname}${window.location.search}`,
                );
                setSelectedSources(defaultSources());
                setImportJob(null);
                setSelectedGuidebookVisitId(null);
                setSelectedListId(null);
                setInitialLogPlaceId(null);
                setEditingVisitId(null);
                setLaunchStage("welcome");
                setScreenStack([{ type: "tab", tab: "find" }]);
              }}
            />
          ) : currentScreen.type === "place" ? (
            <PlacePage
              placeId={currentScreen.placeId}
              onBack={goBack}
              onLogVisit={logPlace}
            />
          ) : currentScreen.tab === "find" ? (
            <FindScreen
              onOpenProfile={openProfile}
              onOpenPlace={openPlace}
              onSaveFromLink={() =>
                setLinkRequest({
                  key: Date.now(),
                  text: "",
                  arrival: "paste",
                  startedAt: Date.now(),
                })
              }
              onOpenVisit={(visitId) => {
                setSelectedGuidebookVisitId(visitId);
                setPreviousTab("guidebook");
                setScreenStack([{ type: "tab", tab: "guidebook" }]);
              }}
              onBringSaves={() => setLaunchStage("sources")}
            />
          ) : currentScreen.tab === "log" ? (
            <LogScreen
              initialPlaceId={initialLogPlaceId}
              editVisitId={editingVisitId}
              onCancel={() =>
                initialLogPlaceId
                  ? returnFromLog()
                  : selectTab(previousTab)
              }
              onDone={returnFromLog}
              onEditSaved={(visitId) => {
                setSelectedGuidebookVisitId(visitId);
                setEditingVisitId(null);
                setInitialLogPlaceId(null);
                setScreenStack([{ type: "tab", tab: "guidebook" }]);
              }}
              onOpenGuidebook={() => {
                setInitialLogPlaceId(null);
                setEditingVisitId(null);
                selectTab("guidebook");
              }}
            />
          ) : currentScreen.tab === "guidebook" ? (
            <GuidebookScreen
              selectedVisitId={selectedGuidebookVisitId}
              onSelectVisit={setSelectedGuidebookVisitId}
              onOpenProfile={openProfile}
              onLogVisit={() => selectTab("log")}
              onEditVisit={editVisit}
              onOpenPlace={openPlace}
            />
          ) : currentScreen.tab === "lists" ? (
            <ListsScreen
              selectedListId={selectedListId}
              onSelectList={setSelectedListId}
              onOpenPlace={openPlace}
            />
          ) : (
            <div className="screen-content">
              <header className="screen-header">
                <div>
                  <p className="eyebrow">Operation Food Critic</p>
                  <h1>{activeTabDetails.title}</h1>
                </div>
                {canOpenProfile && (
                  <button
                    className="me-button"
                    type="button"
                    onClick={openProfile}
                    aria-label="Open profile"
                  >
                    <span>Me</span>
                  </button>
                )}
              </header>
              <p className="placeholder">Coming right up.</p>
            </div>
          )}
        </div>

        <SaveFromLink
          request={linkRequest}
          onClose={() => setLinkRequest(null)}
          onSaved={(saved) => {
            // Real only: keep every save's time and how it arrived.
            if (mode !== "real") return;
            dispatch({
              type: "addCapture",
              capture: {
                placeId: saved.place.id,
                placeName: saved.place.name,
                arrival: saved.arrival,
                seconds: Math.round(saved.seconds * 10) / 10,
                date: localDateString(),
              },
            });
          }}
          onOpenPlace={(placeId) => {
            setLinkRequest(null);
            setScreenStack([
              { type: "tab", tab: "find" },
              { type: "place", placeId, from: "find" },
            ]);
          }}
        />

        <NoticeToast
          onOpenProfile={() =>
            openProfileFrom(
              currentScreen.type === "tab" ? currentScreen.tab : activeTab,
            )
          }
        />

        {importJob && (
          <div className="background-import-pill" role="status">
            <span>
              {importJob.progress} of {importJob.placeIds.length} in
            </span>
            <i
              style={{
                width: `${
                  importJob.placeIds.length === 0
                    ? 100
                    : (importJob.progress / importJob.placeIds.length) * 100
                }%`,
              }}
            />
          </div>
        )}

        {currentScreen.type !== "share" &&
          !(currentScreen.type === "tab" && currentScreen.tab === "log") && (
        <nav className="tab-bar" aria-label="Main navigation">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const isLog = tab.id === "log";

            return (
              <button
                key={tab.id}
                className={`tab-button ${isActive ? "active" : ""} ${
                  isLog ? "log-tab" : ""
                }`}
                type="button"
                onClick={() => selectTab(tab.id)}
                aria-current={isActive ? "page" : undefined}
              >
                <span className={isLog ? "log-icon" : "tab-icon"}>
                  <Icon size={isLog ? 22 : 21} strokeWidth={isActive ? 2.5 : 2} />
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
        )}
      </section>
    </main>
  );
}

export default App;
