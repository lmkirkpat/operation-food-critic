import type { Place } from "../../store/types";

export function entryNumberLabel(place: Place): string {
  return String(place.entryNumber ?? 0).padStart(3, "0");
}

export default function EntryNumber({ place }: { place: Place }) {
  return <span className="entry-number">{entryNumberLabel(place)}</span>;
}
