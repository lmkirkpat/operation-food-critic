import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import type { LatLng } from "../store/geo";
import { usePlaces } from "../store/PlacesStore";
import type { Place } from "../store/types";
import type { FindMapProps } from "./FindMap";
import { MapPreviewCard, OffMapSheet } from "./MapParts";

const TILE_URL = "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";
const ATTRIBUTION =
  '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors © <a href="https://carto.com/attributions">CARTO</a>';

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

const youIcon = L.divIcon({
  className: "street-you",
  html: '<span class="street-you-dot"></span><span class="street-you-label">You</span>',
  iconSize: [44, 44],
  iconAnchor: [22, 22],
});

/** Fits the filtered places on start, or Utah County's box when there are none. */
function StartView({ points, fallback }: { points: LatLng[]; fallback: L.LatLngBoundsExpression }) {
  const map = useMap();
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    if (points.length > 0) {
      map.fitBounds(L.latLngBounds(points.map((point) => [point.lat, point.lng])), {
        padding: [40, 40],
        maxZoom: 15,
      });
    } else {
      map.fitBounds(fallback);
    }
  }, [fallback, map, points]);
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

interface Placed {
  place: Place;
  position: LatLng;
}

function Pins({
  placed,
  selectedId,
  onSelect,
}: {
  placed: Placed[];
  selectedId: string | null;
  onSelect: (placeId: string, containerY: number) => void;
}) {
  const map = useMap();
  return (
    <>
      {placed.map(({ place, position }) => (
        <Marker
          key={place.id}
          position={[position.lat, position.lng]}
          icon={pinIcon(place.id === selectedId)}
          title={place.name}
          alt={`Preview ${place.name}`}
          zIndexOffset={place.id === selectedId ? 1000 : 0}
          eventHandlers={{
            click: (event) => {
              L.DomEvent.stopPropagation(event);
              onSelect(place.id, map.latLngToContainerPoint(event.latlng).y);
            },
          }}
        />
      ))}
    </>
  );
}

export default function StreetMap({ places, onOpenPlace }: FindMapProps) {
  const { state, positionOf, here } = usePlaces();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showOffMap, setShowOffMap] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [selectedY, setSelectedY] = useState(0);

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
  const countyBox = useMemo<L.LatLngBoundsExpression>(() => {
    const view =
      state.map.views.find((candidate) => candidate.id === "utah-county") ?? state.map.views[0];
    return [
      [view.s, view.w],
      [view.n, view.e],
    ];
  }, [state.map.views]);
  const selected = placed.find((item) => item.place.id === selectedId);

  return (
    <div className="find-map">
      <div className="map-canvas street-canvas" ref={canvasRef}>
        <span className="map-count-pill">{placed.length} on the map</span>

        <MapContainer
          className="street-map"
          center={[40.3, -111.7]}
          zoom={10}
          zoomControl={false}
          attributionControl={false}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer url={TILE_URL} attribution={ATTRIBUTION} subdomains="abcd" detectRetina />
          <AttributionBottomLeft />
          <StartView points={placed.map((item) => item.position)} fallback={countyBox} />
          <SizeWatcher />
          <ClickAway onClick={() => setSelectedId(null)} />

          {here && (
            <Marker
              position={[here.lat, here.lng]}
              icon={youIcon}
              interactive={false}
              keyboard={false}
            />
          )}

          <Pins
            placed={placed}
            selectedId={selectedId}
            onSelect={(placeId, y) => {
              setSelectedY(y);
              setSelectedId((current) => (current === placeId ? null : placeId));
            }}
          />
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
          noCoordinates.length > 0 && (
            <button
              className="off-map-button"
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                setShowOffMap(true);
              }}
            >
              {noCoordinates.length} off the map
            </button>
          )
        )}
      </div>

      {showOffMap && (
        <OffMapSheet
          places={noCoordinates}
          onClose={() => setShowOffMap(false)}
          onOpenPlace={onOpenPlace}
        />
      )}
    </div>
  );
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
