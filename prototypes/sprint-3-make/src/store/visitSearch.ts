import type { Dish, Place, Visit } from "./types";

/** Lowercase, accents off: "Café" matches "cafe". */
export function foldText(value: string | null | undefined): string {
  return (value ?? "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase();
}

export type VisitMatch =
  | { kind: "dish"; key: string; visit: Visit; place: Place; dish: Dish }
  | { kind: "note"; key: string; visit: Visit; place: Place };

/** Dish names and visit notes that contain the search, newest visit first. */
export function searchVisits(
  visits: Visit[],
  placeById: (id: string) => Place | undefined,
  search: string,
): VisitMatch[] {
  const needle = foldText(search.trim());
  if (!needle) return [];
  const matches: VisitMatch[] = [];
  [...visits]
    .sort((first, second) => second.date.localeCompare(first.date))
    .forEach((visit) => {
      const place = placeById(visit.placeId);
      if (!place) return;
      visit.dishes.forEach((dish, index) => {
        if (foldText(dish.name).includes(needle)) {
          matches.push({ kind: "dish", key: `${visit.id}-d${index}`, visit, place, dish });
        }
      });
      if (foldText(visit.note).includes(needle)) {
        matches.push({ kind: "note", key: `${visit.id}-note`, visit, place });
      }
    });
  return matches;
}

export interface TextPart {
  text: string;
  hit: boolean;
}

/**
 * Splits text into plain and matching parts (accent-insensitive), starting the
 * snippet near the first match so a one-line ellipsis doesn't hide it.
 */
export function highlightParts(text: string, search: string, lead = 28): TextPart[] {
  const needle = foldText(search.trim());
  if (!needle) return [{ text, hit: false }];
  // Fold character by character, so folded positions map back to the original.
  let folded = "";
  const origin: number[] = [];
  Array.from(text).reduce((offset, character) => {
    const piece = foldText(character);
    for (let index = 0; index < piece.length; index += 1) origin.push(offset);
    folded += piece;
    return offset + character.length;
  }, 0);
  origin.push(text.length);

  const hits: Array<[number, number]> = [];
  let from = folded.indexOf(needle);
  while (from !== -1) {
    hits.push([origin[from], origin[from + needle.length]]);
    from = folded.indexOf(needle, from + needle.length);
  }
  if (hits.length === 0) return [{ text, hit: false }];

  let start = 0;
  if (hits[0][0] > lead) {
    const space = text.lastIndexOf(" ", hits[0][0] - 12);
    start = space > 0 ? space + 1 : hits[0][0];
  }
  const parts: TextPart[] = start > 0 ? [{ text: "…", hit: false }] : [];
  let cursor = start;
  hits.forEach(([hitStart, hitEnd]) => {
    if (hitStart > cursor) parts.push({ text: text.slice(cursor, hitStart), hit: false });
    parts.push({ text: text.slice(hitStart, hitEnd), hit: true });
    cursor = hitEnd;
  });
  if (cursor < text.length) parts.push({ text: text.slice(cursor), hit: false });
  return parts;
}
