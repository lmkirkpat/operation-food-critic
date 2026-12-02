import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import { LocateFixed, Minus, Plus } from "lucide-react";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import type { LatLng } from "../store/geo";
import { usePlaces } from "../store/PlacesStore";
import type { Place } from "../store/types";
import type { FindMapProps } from "./FindMap";
import { MapPreviewCard, OffMapSheet } from "./MapParts";

// OpenStreetMap's own tiles: free with attribution, light use only
// (https://operations.osmfoundation.org/policies/tiles/). CARTO's free basemaps now
// return an "API KEY REQUIRED" watermark tile with a 200, so they can't be used keyless.
const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTRIBUTION =
  '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
/** Pins closer than this on screen merge into a cluster. */
const CLUSTER_PX = 32;
/** No tile by then (offline, or blocked): fall back to the drawn map. */
const TILE_TIMEOUT_MS = 4000;

// Lucide's MapPin, as markup for a Leaflet divIcon (never Leaflet's default image icons).
const PIN_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3" fill="var(--paper)"/></svg>';

const iconCache = new Map<string, L.DivIcon>();

function pinIcon(selected: boolean): L.DivIcon {
  const key = selected ? "pin-selected" : "pin";
  let icon = iconCache.get(key);
  if (!icon) {
    icon = L.divIcon({
      className: `street-pin ${selected ? "selected" : ""}`,
      html: `<span class="street-pin-ring"></span>${PIN_SVG}`,
      // A 44px tap area with the pin's tip at the bottom centre.
      iconSize: [44, 44],
      iconAnchor: [22, 42],
    });
    iconCache.set(key, icon);
  }
  return icon;
}

function clusterIcon(count: number): L.DivIcon {
  const key = `cluster-${count}`;
  let icon = iconCache.get(key);
  if (!icon) {
    icon = L.divIcon({
      className: "street-cluster",
      html: `<span>${count}</span>`,
      iconSize: [44, 44],
      iconAnchor: [22, 22],
    });
    iconCache.set(key, icon);
  }
  return icon;
}

const youIcon = L.divIcon({
  className: "street-you",
  html: '<span class="street-you-dot"></span><span class="street-you-label">You</span>',
  iconSize: [44, 44],
  iconAnchor: [22, 22],
});

interface Placed {
  place: Place;
  position: LatLng;
}

interface Group {
  key: string;
  members: Placed[];
  lat: number;
  lng: number;
}

/** Greedy screen-space clustering of the pins in view. The selected pin always stays a pin. */
function clusterInView(map: L.Map, inView: Placed[], selectedId: string | null): Group[] {
  const points = inView.map((item) => ({
    item,
    point: map.latLngToContainerPoint([item.position.lat, item.position.lng]),
  }));
  const used = new Set<number>();
  const groups: Group[] = [];
  points.forEach((start, startIndex) => {
    if (used.has(startIndex)) return;
    used.add(startIndex);
    const members = [start];
    if (start.item.place.id !== selectedId) {
      points.forEach((candidate, index) => {
        if (used.has(index) || candidate.item.place.id === selectedId) return;
        if (start.point.distanceTo(candidate.point) < CLUSTER_PX) {
          used.add(index);
          members.push(candidate);
        }
      });
    }
    const items = members.map((member) => member.item);
    groups.push({
      key: items
        .map((item) => item.place.id)
        .sort()
        .join("|"),
      members: items,
      lat: items.reduce((sum, item) => sum + item.position.lat, 0) / items.length,
      lng: items.reduce((sum, item) => sum + item.position.lng, 0) / items.length,
    });
  });
  return groups;
}

function boundsOf(items: Placed[]) {
  return L.latLngBounds(items.map((item) => [item.position.lat, item.position.lng]));
}

/** Re-renders the parent after every zoom or move, so counts and clusters follow the view. */
function ViewWatcher({ onChange }: { onChange: () => void }) {
  useMapEvents({ moveend: onChange, zoomend: onChange });
  return null;
}

/** Keeps Leaflet's size right when the List | Map toggle or the frame resizes it. */
function SizeWatcher() {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}

function ClickAway({ onClick }: { onClick: () => void }) {
  useMapEvents({ click: onClick });
  return null;
}

/** The attribution, kept visible and small, bottom left. */
function AttributionBottomLeft() {
  const map = useMap();
  useEffect(() => {
    const control = L.control.attribution({ position: "bottomleft", prefix: false });
    control.addTo(map);
    // TileLayer registered its attribution before this control existed.
    control.addAttribution(ATTRIBUTION);
    return () => {
      control.remove();
    };
  }, [map]);
  return null;
}

export default function StreetMap({
  places,
  onOpenPlace,
  onFallback,
}: FindMapProps & { onFallback?: () => void }) {
  const { state, positionOf, here, mode, location, requestLocation } = usePlaces();
  const [map, setMap] = useState<L.Map | null>(null);
  const [, setViewVersion] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showOffMap, setShowOffMap] = useState(false);
  const [selectedY, setSelectedY] = useState(0);
  const canvasRef = useRef<HTMLDivElement>(null);
  const tileLoadedRef = useRef(false);
  const recentrePendingRef = useRef(false);

  const placed = useMemo(
    () =>
      places
        .map((place) => ({ place, position: positionOf(place) }))
        .filter((item): item is Placed => item.position !== null),
    [places, positionOf],
  );
  const noCoordinates = useMemo(
    () => places.filter((place) => positionOf(place) === null),
    [places, positionOf],
  );
  const countyBox = useMemo(() => {
    const view =
      state.map.views.find((candidate) => candidate.id === "utah-county") ?? state.map.views[0];
    return L.latLngBounds([view.s, view.w], [view.n, view.e]);
  }, [state.map.views]);

  const fitStart = (target: L.Map, animate: boolean) => {
    if (placed.length > 0) {
      target.fitBounds(boundsOf(placed), { padding: [40, 40], maxZoom: 15, animate });
    } else {
      target.fitBounds(countyBox, { animate });
    }
  };

  // Start fitted to the filtered places (once, when the map exists).
  const startedRef = useRef(false);
  useEffect(() => {
    if (!map || startedRef.current) return;
    startedRef.current = true;
    fitStart(map, false);
    // Only on first mount: later filter changes keep the person's view.
  }, [map]);

  // Fallback: no tile within 4 s means no signal, so show the drawn map instead.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!tileLoadedRef.current) onFallback?.();
    }, TILE_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [onFallback]);

  // Recentre waits for the first fix when location is still being asked for.
  useEffect(() => {
    if (!map || !recentrePendingRef.current || !here) return;
    if (location.status === "on" || location.status === "off") {
      recentrePendingRef.current = false;
      map.flyTo([here.lat, here.lng], 14);
    }
  }, [here, location.status, map]);

  const recentre = () => {
    if (!map) return;
    if (mode !== "real") {
      fitStart(map, true);
      return;
    }
    requestLocation();
    if ((location.status === "on" || location.status === "off") && here) {
      map.flyTo([here.lat, here.lng], 14);
    } else {
      recentrePendingRef.current = true;
    }
  };

  const viewBounds = map?.getBounds();
  const inView = viewBounds
    ? placed.filter((item) => viewBounds.contains([item.position.lat, item.position.lng]))
    : placed;
  const offMap = [
    ...placed.filter((item) => !inView.includes(item)).map((item) => item.place),
    ...noCoordinates,
  ];
  const groups = map ? clusterInView(map, inView, selectedId) : [];
  const selected = inView.find((item) => item.place.id === selectedId);

  return (
    <div className="find-map">
      <div className="map-canvas street-canvas" ref={canvasRef}>
        <span className="map-count-pill">{inView.length} on the map</span>

        <div className="map-controls" aria-label="Map controls">
          <button type="button" onClick={() => map?.zoomIn()} aria-label="Zoom in">
            <Plus size={18} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => map?.zoomOut()} aria-label="Zoom out">
            <Minus size={18} aria-hidden="true" />
          </button>
          <button type="button" onClick={recentre} aria-label="Recenter map">
            <LocateFixed size={18} aria-hidden="true" />
          </button>
        </div>

        <MapContainer
          ref={setMap}
          className="street-map"
          center={[40.3, -111.7]}
          zoom={10}
          zoomControl={false}
          attributionControl={false}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            url={TILE_URL}
            attribution={ATTRIBUTION}
            maxZoom={19}
            eventHandlers={{
              tileload: () => {
                tileLoadedRef.current = true;
              },
            }}
          />
          <AttributionBottomLeft />
          <SizeWatcher />
          <ViewWatcher onChange={() => setViewVersion((version) => version + 1)} />
          <ClickAway onClick={() => setSelectedId(null)} />

          {here && (
            <Marker
              position={[here.lat, here.lng]}
              icon={youIcon}
              interactive={false}
              keyboard={false}
            />
          )}

          {map &&
            groups.map((group) =>
              group.members.length > 1 ? (
                <Marker
                  key={group.key}
                  position={[group.lat, group.lng]}
                  icon={clusterIcon(group.members.length)}
                  title={`${group.members.length} places, zoom in`}
                  alt={`${group.members.length} places, zoom in`}
                  eventHandlers={{
                    click: (event) => {
                      L.DomEvent.stopPropagation(event);
                      setSelectedId(null);
                      map.fitBounds(boundsOf(group.members), { padding: [48, 48], maxZoom: 17 });
                    },
                  }}
                />
              ) : (
                <Marker
                  key={group.key}
                  position={[group.lat, group.lng]}
                  icon={pinIcon(group.members[0].place.id === selectedId)}
                  title={group.members[0].place.name}
                  alt={`Preview ${group.members[0].place.name}`}
                  zIndexOffset={group.members[0].place.id === selectedId ? 1000 : 0}
                  eventHandlers={{
                    click: (event) => {
                      L.DomEvent.stopPropagation(event);
                      const placeId = group.members[0].place.id;
                      setSelectedY(map.latLngToContainerPoint(event.latlng).y);
                      setSelectedId((current) => (current === placeId ? null : placeId));
                    },
                  }}
                />
              ),
            )}
        </MapContainer>

        {selected ? (
          <MapPreviewCard
            place={selected.place}
            placement={
              selectedY > (canvasRef.current?.clientHeight ?? 430) * 0.58 ? "top" : "bottom"
            }
            onOpenPlace={onOpenPlace}
          />
        ) : (
          offMap.length > 0 && (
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
          )
        )}
      </div>

      {showOffMap && (
        <OffMapSheet
          places={offMap}
          onClose={() => setShowOffMap(false)}
          onOpenPlace={onOpenPlace}
        />
      )}
    </div>
  );
}
