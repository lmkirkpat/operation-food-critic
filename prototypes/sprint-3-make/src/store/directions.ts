import type { LatLng } from "./geo";
import type { Place } from "./types";

/** "My own spot" places get the placeholder city "Somewhere", which isn't a real city. */
function realCity(place: Place): string | null {
  const city = place.city?.trim();
  return city && city !== "Somewhere" ? city : null;
}

/** Address, else "lat,lng", else name plus city; null when there's nothing to go on. */
export function directionsDestination(place: Place, position: LatLng | null): string | null {
  if (place.address.trim()) return place.address.trim();
  if (position) return `${position.lat},${position.lng}`;
  const city = realCity(place);
  return city ? `${place.name}, ${city}` : null;
}

function prefersAppleMaps(): boolean {
  const agent = navigator.userAgent;
  const platform = navigator.platform ?? "";
  return /iPhone|iPad|iPod|Macintosh/.test(agent) || /^(iPhone|iPad|iPod|MacIntel)$/.test(platform);
}

export function directionsUrl(place: Place, destination: string): string {
  const encoded = encodeURIComponent(destination);
  if (prefersAppleMaps()) {
    return `https://maps.apple.com/?daddr=${encoded}&q=${encodeURIComponent(place.name)}`;
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${encoded}`;
}

/** A plain link with target _blank: works in Safari and in the installed Home Screen app. */
export function openExternal(url: string) {
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.target = "_blank";
  anchor.rel = "noopener noreferrer";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}
