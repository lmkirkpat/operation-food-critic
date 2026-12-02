import { serializeState } from "./saved";
import type { PlacesState, SavedState } from "./types";

export interface BackupFile extends SavedState {
  kind: "ofc-backup";
}

function localDateStamp(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** The same state Real mode saves, as a file. */
export async function buildBackup(state: PlacesState): Promise<BackupFile> {
  return { kind: "ofc-backup", ...serializeState(state) };
}

export function downloadJson(value: unknown, fileName: string) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(value)], { type: "application/json" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // Safari starts the download after click returns, so revoke later.
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export function backupFileName() {
  return `ofc-backup-${localDateStamp()}.json`;
}
