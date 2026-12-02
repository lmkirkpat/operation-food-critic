import { localDateString } from "./clock";
import type { AppMode } from "./mode";
import { blobToDataUrl, dataUrlToBlob, getPhoto, putPhoto, referencedPhotoIds } from "./photos";
import { serializeState } from "./saved";
import type { PlacesState, SavedState } from "./types";

export interface BackupFile extends SavedState {
  kind: "ofc-backup";
  /** photoId to JPEG data URL, for every photo on a saved visit or the draft. */
  photos: Record<string, string>;
}

/** The same state Real mode saves, as a file, with every photo as a data URL. */
export async function buildBackup(state: PlacesState, mode: AppMode): Promise<BackupFile> {
  const photos: Record<string, string> = {};
  for (const id of referencedPhotoIds(state.visits, state.logDraft)) {
    const blob = await getPhoto(id, mode);
    if (blob) photos[id] = await blobToDataUrl(blob);
  }
  return { kind: "ofc-backup", ...serializeState(state), photos };
}

/** Writes a backup's photos into Real mode's store. Rejects if storage is full. */
export async function importBackupPhotos(backup: SavedState) {
  const photos = (backup as Partial<BackupFile>).photos;
  if (!photos || typeof photos !== "object") return;
  for (const [id, dataUrl] of Object.entries(photos)) {
    if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:image/")) continue;
    await putPhoto(id, await dataUrlToBlob(dataUrl));
  }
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
  return `ofc-backup-${localDateString(new Date())}.json`;
}
