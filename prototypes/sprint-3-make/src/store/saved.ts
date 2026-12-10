import { SAVE_VERSION } from "./mode";
import type { PlacesState, SavedState } from "./types";

/** The changeable part of the store: what Real mode saves and a backup carries. */
export function serializeState(state: PlacesState): SavedState {
  return {
    version: SAVE_VERSION,
    savedAt: new Date().toISOString(),
    places: state.places,
    lists: state.lists,
    visits: state.visits,
    moods: state.moods,
    keptMoods: state.keptMoods,
    confirmedMoods: state.confirmedMoods,
    recentlySaved: state.recentlySaved,
    preferences: state.preferences,
    logDraft: state.logDraft,
    captures: state.captures,
    sources: state.sources,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function looksLikePlace(value: unknown) {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    Array.isArray(value.lists) &&
    Array.isArray(value.moods)
  );
}

function looksLikeVisit(value: unknown) {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.placeId === "string" &&
    typeof value.date === "string" &&
    Array.isArray(value.dishes)
  );
}

/**
 * Reads saved Real-mode state. Returns null when it won't parse or doesn't look
 * like ours, so the caller can set it aside instead of treating it as empty.
 * Every place and visit must look right: one bad row makes the whole thing
 * unreadable, rather than quietly dropping that row.
 */
export function parseSaved(raw: string): SavedState | null {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(value) || !Array.isArray(value.places)) return null;
  if (!value.places.every(looksLikePlace)) return null;
  if (value.visits !== undefined) {
    if (!Array.isArray(value.visits) || !value.visits.every(looksLikeVisit)) {
      return null;
    }
  }
  return value as unknown as SavedState;
}

/** A backup also needs a version and a visits array. */
export function parseBackup(raw: string): SavedState | null {
  const saved = parseSaved(raw);
  if (!saved) return null;
  if (typeof saved.version !== "number" || !Array.isArray(saved.visits)) {
    return null;
  }
  return saved;
}
