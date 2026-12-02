// House rule 14 (real-mode-prompts.md, RM0): DEMO is the app exactly as the
// peer test sees it: data.now (9:41), data.origin, data.logGuess, the seed data,
// the drawn map, and nothing saved across reloads except MODE_KEY. Anything real
// (device clock, location, saving) runs only when getMode() === "real", unless a
// prompt says a change applies to both modes.

export type AppMode = "demo" | "real";

export const MODE_KEY = "ofc-mode";
export const REAL_KEY = "ofc-real-v1";
export const SAVE_VERSION = 1;

let currentMode: AppMode = "demo";

/** The mode the provider is rendering. Module-level so plain helpers (now(), isOpenNow) can read it. */
export function getMode(): AppMode {
  return currentMode;
}

export function setCurrentMode(mode: AppMode) {
  currentMode = mode;
}

export function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Returns false when the write failed (storage full or blocked). */
export function writeStorage(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function removeStorage(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Nothing to do: the key stays, and the next save overwrites it.
  }
}

export function saveModeChoice(mode: AppMode) {
  writeStorage(MODE_KEY, mode);
}

/** #demo and #real force a mode (and save it); otherwise the last mode, default Demo. */
export function modeFromLaunch(): AppMode {
  const hash = window.location.hash.toLocaleLowerCase();
  if (hash === "#demo" || hash === "#real") {
    const forced = hash === "#real" ? "real" : "demo";
    saveModeChoice(forced);
    return forced;
  }
  return readStorage(MODE_KEY) === "real" ? "real" : "demo";
}
