import { useMemo, useState } from "react";
import {
  Check,
  ChevronRight,
  LocateFixed,
  MapPin,
  Minus,
  Plus,
  Sparkles,
} from "lucide-react";
import type { LatLng } from "../store/geo";
import type { MapView, Place } from "../store/types";
import { distanceLabel, usePlaces } from "../store/PlacesStore";
import BottomSheet from "./BottomSheet";

const MAP_WIDTH = 345;
const MAP_HEIGHT = 430;
const CLUSTER_DISTANCE = 24;

interface ProjectedPlace {
  place: Place;
  x: number;
  y: number;
}

interface PinCluster {
  places: ProjectedPlace[];
  x: number;
  y: number;
}

function insideView(
  lat: number | null,
  lng: number | null,
  view: MapView,
) {
  return (
    lat !== null &&
    lng !== null &&
    lat <= view.n &&
    lat >= view.s &&
    lng >= view.w &&
    lng <= view.e
  );
}

function project(lat: number, lng: number, view: MapView) {
  return {
    x: ((lng - view.w) / (view.e - view.w)) * MAP_WIDTH,
    y: ((view.n - lat) / (view.n - view.s)) * MAP_HEIGHT,
  };
}

function clusterPlaces(points: ProjectedPlace[]): PinCluster[] {
  const seen = new Set<number>();
  const clusters: PinCluster[] = [];

  points.forEach((point, startIndex) => {
    if (seen.has(startIndex)) return;
    const indexes = [startIndex];
    const members: ProjectedPlace[] = [];
    seen.add(startIndex);

    while (indexes.length > 0) {
      const currentIndex = indexes.pop();
      if (currentIndex === undefined) break;
      const current = points[currentIndex];
      members.push(current);

      points.forEach((candidate, candidateIndex) => {
        if (seen.has(candidateIndex)) return;
        const distance = Math.hypot(
          current.x - candidate.x,
          current.y - candidate.y,
        );
        if (distance < CLUSTER_DISTANCE) {
          seen.add(candidateIndex);
          indexes.push(candidateIndex);
        }
      });
    }

    clusters.push({
      places: members,
      x: members.reduce((sum, member) => sum + member.x, 0) / members.length,
      y: members.reduce((sum, member) => sum + member.y, 0) / members.length,
    });
  });

  return clusters;
}

function nearestDetailView(
  cluster: PinCluster,
  views: MapView[],
  positionOf: (place: Place) => LatLng | null,
): MapView | undefined {
  const detailViews = views.filter(
    (view) => view.id === "slc" || view.id === "utah-county",
  );
  const scored = detailViews.map((view) => {
    const inside = cluster.places.filter((item) => {
      const position = positionOf(item.place);
      return insideView(position?.lat ?? null, position?.lng ?? null, view);
    }).length;
    const centerLat = (view.n + view.s) / 2;
    const centerLng = (view.e + view.w) / 2;
    const clusterLat =
      cluster.places.reduce(
        (sum, item) => sum + (positionOf(item.place)?.lat ?? 0),
        0,
      ) / cluster.places.length;
    const clusterLng =
      cluster.places.reduce(
        (sum, item) => sum + (positionOf(item.place)?.lng ?? 0),
        0,
      ) / cluster.places.length;
    return {
      view,
      inside,
      distance: Math.hypot(centerLat - clusterLat, centerLng - clusterLng),
    };
  });

  return scored.sort(
    (first, second) =>
      second.inside - first.inside || first.distance - second.distance,
  )[0]?.view;
}

export default function FindMap({
  places,
  onOpenPlace,
  allowClearFilters = true,
}: {
  places: Place[];
  onOpenPlace: (placeId: string) => void;
  allowClearFilters?: boolean;
}) {
  const { state, dispatch, positionOf, milesTo, here, mode, requestLocation } =
    usePlaces();
  const [viewId, setViewId] = useState(state.map.default);
  const placeInside = (place: Place, target: MapView) => {
    const position = positionOf(place);
    return insideView(position?.lat ?? null, position?.lng ?? null, target);
  };
  const [showOffMap, setShowOffMap] = useState(false);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const view =
    state.map.views.find((candidate) => candidate.id === viewId) ??
    state.map.views[0];
  const defaultView =
    state.map.views.find(
      (candidate) => candidate.id === state.map.default,
    ) ?? state.map.views[0];
  const viewSteps = ["slc", "utah-county", state.map.default]
    .map((id) => state.map.views.find((candidate) => candidate.id === id))
    .filter((candidate): candidate is MapView => Boolean(candidate));
  const viewStepIndex = viewSteps.findIndex((step) => step.id === view.id);
  const allMappedPlaces = state.places.filter((place) =>
    placeInside(place, defaultView),
  ).length;

  const { inView, offMap, clusters } = useMemo(() => {
    const visible = places.filter((place) => placeInside(place, view));
    const projected = visible.map((place) => {
      const position = positionOf(place) as LatLng;
      return { place, ...project(position.lat, position.lng, view) };
    });
    return {
      inView: projected,
      offMap: places.filter((place) => !placeInside(place, view)),
      clusters:
        view.id === state.map.default
          ? clusterPlaces(projected)
          : projected.map((item) => ({
              places: [item],
              x: item.x,
              y: item.y,
            })),
    };
    // placeInside reads positionOf, which is in the deps.
  }, [places, positionOf, state.map.default, view]);
  const selectedPoint = inView.find(
    (item) => item.place.id === selectedPlaceId,
  );
  const selectedMoods = selectedPoint
    ? (state.keptMoods[selectedPoint.place.id] ?? []).slice(0, 2)
    : [];

  const changeView = (nextView: MapView | undefined) => {
    if (!nextView) return;
    setSelectedPlaceId(null);
    setViewId(nextView.id);
  };

  return (
    <div className="find-map">
      <div
        className="map-canvas"
        onClick={() => setSelectedPlaceId(null)}
      >
        <span className="map-count-pill">
          {inView.length} of {allMappedPlaces} on the map
        </span>

        <div className="map-controls" aria-label="Map controls">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              changeView(viewSteps[viewStepIndex - 1]);
            }}
            disabled={viewStepIndex <= 0}
            aria-label="Zoom in"
          >
            <Plus size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              changeView(viewSteps[viewStepIndex + 1]);
            }}
            disabled={viewStepIndex < 0 || viewStepIndex >= viewSteps.length - 1}
            aria-label="Zoom out"
          >
            <Minus size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              if (mode === "real") requestLocation();
              changeView(defaultView);
            }}
            aria-label="Recenter map"
          >
            <LocateFixed size={18} aria-hidden="true" />
          </button>
        </div>

        <svg
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          role="img"
          aria-label={`${view.label} map with ${inView.length} places`}
          onClick={() => setSelectedPlaceId(null)}
        >
          <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="var(--paper)" />

          {state.map.lakes.map((lake) => {
            if (!insideView(lake.lat, lake.lng, view)) return null;
            const center = project(lake.lat, lake.lng, view);
            const horizontal = project(lake.lat, lake.lng + lake.rLng, view);
            const vertical = project(lake.lat + lake.rLat, lake.lng, view);
            return (
              <ellipse
                key={lake.name}
                cx={center.x}
                cy={center.y}
                rx={Math.abs(horizontal.x - center.x)}
                ry={Math.abs(vertical.y - center.y)}
                fill="#d5e3e2"
                stroke="#bfd3d1"
                strokeWidth="1"
              />
            );
          })}

          {state.map.roads.map((road) => (
            <polyline
              key={road.name}
              points={road.pts
                .map(([lat, lng]) => {
                  const point = project(lat, lng, view);
                  return `${point.x},${point.y}`;
                })
                .join(" ")}
              fill="none"
              stroke="#cfc9bc"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={road.name === "I-15" ? 4 : 2}
              vectorEffect="non-scaling-stroke"
            />
          ))}

          {state.map.labels.map(([label, lat, lng]) => {
            if (!insideView(lat, lng, view)) return null;
            const point = project(lat, lng, view);
            return (
              <text
                key={label}
                x={point.x}
                y={point.y}
                fill="var(--ink-2)"
                fontSize="11"
                fontWeight="650"
                textAnchor="middle"
              >
                {label}
              </text>
            );
          })}

          {here &&
            insideView(here.lat, here.lng, view) &&
            (() => {
              const you = project(here.lat, here.lng, view);
              return (
                <g className="you-marker" aria-label="You are here">
                  <circle
                    cx={you.x}
                    cy={you.y}
                    r="9"
                    fill="var(--on-accent)"
                    opacity="0.8"
                  />
                  <circle cx={you.x} cy={you.y} r="5" fill="var(--ink-2)" />
                  <text
                    x={you.x}
                    y={you.y - 12}
                    fill="var(--ink-2)"
                    fontSize="12"
                    fontWeight="750"
                    textAnchor="middle"
                  >
                    You
                  </text>
                </g>
              );
            })()}

          {clusters.map((cluster) => {
            if (cluster.places.length > 1) {
              return (
                <g
                  key={cluster.places
                    .map((item) => item.place.id)
                    .sort()
                    .join("-")}
                  className="map-cluster"
                  role="button"
                  tabIndex={0}
                  aria-label={`${cluster.places.length} places, zoom in`}
                  onClick={(event) => {
                    event.stopPropagation();
                    const detail = nearestDetailView(
                      cluster,
                      state.map.views,
                      positionOf,
                    );
                    changeView(detail);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      const detail = nearestDetailView(
                        cluster,
                        state.map.views,
                        positionOf,
                      );
                      changeView(detail);
                    }
                  }}
                >
                  <circle
                    cx={cluster.x}
                    cy={cluster.y}
                    r="22"
                    fill="transparent"
                  />
                  <circle
                    cx={cluster.x}
                    cy={cluster.y}
                    r="16"
                    fill="var(--accent)"
                  />
                  <text
                    x={cluster.x}
                    y={cluster.y + 4}
                    fill="var(--card)"
                    fontSize="12"
                    fontWeight="750"
                    textAnchor="middle"
                  >
                    {cluster.places.length}
                  </text>
                </g>
              );
            }

            const item = cluster.places[0];
            const selected = item.place.id === selectedPlaceId;
            return (
              <g
                key={item.place.id}
                className={`map-pin ${selected ? "selected" : ""}`}
                role="button"
                tabIndex={0}
                aria-label={`Preview ${item.place.name}`}
                onClick={(event) => {
                  event.stopPropagation();
                  setSelectedPlaceId((current) =>
                    current === item.place.id ? null : item.place.id,
                  );
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    event.stopPropagation();
                    setSelectedPlaceId((current) =>
                      current === item.place.id ? null : item.place.id,
                    );
                  }
                }}
              >
                <circle cx={item.x} cy={item.y} r="22" fill="transparent" />
                {selected && (
                  <>
                    <circle
                      cx={item.x}
                      cy={item.y - 15}
                      r="20"
                      fill="var(--accent)"
                    />
                    <circle
                      cx={item.x}
                      cy={item.y - 15}
                      r="18"
                      fill="var(--paper)"
                    />
                  </>
                )}
                <MapPin
                  x={item.x - (selected ? 15 : 12)}
                  y={item.y - (selected ? 30 : 24)}
                  width={selected ? 30 : 24}
                  height={selected ? 30 : 24}
                  fill="var(--accent)"
                  color="var(--accent)"
                  strokeWidth={2.2}
                />
              </g>
            );
          })}
        </svg>

        {inView.length === 0 && allowClearFilters ? (
          <div
            className="map-empty-card"
            onClick={(event) => event.stopPropagation()}
          >
            <strong>Nothing matches. Loosen a filter?</strong>
            <button
              className="secondary-button"
              type="button"
              onClick={() => {
                changeView(defaultView);
                dispatch({ type: "resetFindFilters" });
                dispatch({
                  type: "setFindFilters",
                  filters: { view: "map" },
                });
              }}
            >
              Clear filters
            </button>
          </div>
        ) : selectedPoint ? (
          <article
            className={`map-preview-card ${
              selectedPoint.y > 250 ? "top" : "bottom"
            }`}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="map-preview-copy">
              <strong>{selectedPoint.place.name}</strong>
              <span>
                {[
                  selectedPoint.place.cuisine,
                  distanceLabel(
                    milesTo(selectedPoint.place),
                    state.preferences.distanceUnit,
                  ),
                ].join(" · ")}
              </span>
              <p>
                {selectedPoint.place.note ||
                  "Saved on instinct. Honestly, fair."}
              </p>
              {selectedMoods.length > 0 && (
                <div className="map-preview-moods">
                  {selectedMoods.map((mood) => {
                    const confirmed = (
                      state.confirmedMoods[selectedPoint.place.id] ?? []
                    ).includes(mood);
                    return (
                      <span
                        className={confirmed ? "kept" : "guessed"}
                        key={mood}
                      >
                        {!confirmed && (
                          <Sparkles size={11} aria-label="Guessed mood" />
                        )}
                        {confirmed && (
                          <Check
                            size={11}
                            strokeWidth={3}
                            aria-hidden="true"
                          />
                        )}
                        {mood}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
            <button
              className="primary-button"
              type="button"
              onClick={() => onOpenPlace(selectedPoint.place.id)}
            >
              Open
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </article>
        ) : (
          <button
            className="off-map-button"
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setShowOffMap(true);
            }}
          >
            {offMap.length} off the map
          </button>
        )}
      </div>

      {showOffMap && (
        <BottomSheet
          title="Off the map"
          onClose={() => setShowOffMap(false)}
        >
          <div className="off-map-list">
            {offMap.map((place) => (
              <button
                className="off-map-row"
                type="button"
                key={place.id}
                onClick={() => {
                  setShowOffMap(false);
                  onOpenPlace(place.id);
                }}
              >
                <span>
                  <strong>{place.name}</strong>
                  <small>
                    {[
                      place.cuisine,
                      place.city,
                      distanceLabel(
                        milesTo(place),
                        state.preferences.distanceUnit,
                      ),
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
      )}
    </div>
  );
}
