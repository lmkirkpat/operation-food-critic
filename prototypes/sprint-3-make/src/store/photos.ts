import { useEffect, useState } from "react";
import { getMode, type AppMode } from "./mode";
import type { Dish, LogDraft, Visit } from "./types";

// Real mode keeps photos in IndexedDB (database "ofc", store "photos", key photoId).
// Demo keeps them in memory only, so house rule 14 holds: Demo never opens IndexedDB.

const DB_NAME = "ofc";
const STORE = "photos";
const MAX_EDGE = 1080;
const JPEG_QUALITY = 0.75;

const memoryPhotos = new Map<string, Blob>();
const urlCache = new Map<string, string>();
/** Picked this session but maybe not yet on a saved dish: never garbage-collected until seen in use. */
const pendingIds = new Set<string>();

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE)) {
          request.result.createObjectStore(STORE);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    dbPromise.catch(() => {
      dbPromise = null;
    });
  }
  return dbPromise;
}

function run<T>(
  mode: IDBTransactionMode,
  work: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const transaction = db.transaction(STORE, mode);
        const request = work(transaction.objectStore(STORE));
        transaction.oncomplete = () => resolve(request.result);
        transaction.onerror = () => reject(transaction.error ?? request.error);
        transaction.onabort = () => reject(transaction.error ?? request.error);
      }),
  );
}

function newPhotoId() {
  return `ph-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Stores a photo for the current mode. Rejects when Real's storage is full. */
export async function savePhoto(blob: Blob, mode: AppMode = getMode()): Promise<string> {
  const id = newPhotoId();
  pendingIds.add(id);
  if (mode === "real") {
    await run("readwrite", (store) => store.put(blob, id));
  } else {
    memoryPhotos.set(id, blob);
  }
  return id;
}

export async function putPhoto(id: string, blob: Blob) {
  await run("readwrite", (store) => store.put(blob, id));
}

export async function getPhoto(id: string, mode: AppMode = getMode()): Promise<Blob | null> {
  if (mode !== "real") return memoryPhotos.get(id) ?? null;
  const blob = await run<Blob | undefined>("readonly", (store) => store.get(id));
  return blob ?? null;
}

function forgetUrl(id: string) {
  const url = urlCache.get(id);
  if (url) URL.revokeObjectURL(url);
  urlCache.delete(id);
}

/** Every photo id on a saved visit or the draft. */
export function referencedPhotoIds(visits: Visit[], draft?: LogDraft): Set<string> {
  const ids = new Set<string>();
  const add = (dishes: Dish[]) =>
    dishes.forEach((dish) => {
      if (dish.photoId) ids.add(dish.photoId);
    });
  visits.forEach((visit) => add(visit.dishes));
  if (draft) add(draft.dishes);
  return ids;
}

/**
 * Real only: deletes stored photos no saved visit or draft uses any more (a
 * removed dish, an edited visit). Photos picked this session stay until seen in use.
 */
export async function collectUnusedPhotos(referenced: Set<string>) {
  referenced.forEach((id) => pendingIds.delete(id));
  const keys = await run<IDBValidKey[]>("readonly", (store) => store.getAllKeys());
  const unused = keys.filter(
    (key): key is string => typeof key === "string" && !referenced.has(key) && !pendingIds.has(key),
  );
  if (unused.length === 0) return;
  await run("readwrite", (store) => {
    unused.forEach((id) => store.delete(id));
    return store.count();
  });
  unused.forEach(forgetUrl);
}

/** Loads a photo for display. Null while loading or if it's gone. */
export function usePhotoUrl(photoId: string | null | undefined): string | null {
  const [url, setUrl] = useState<string | null>(() =>
    photoId ? (urlCache.get(photoId) ?? null) : null,
  );

  useEffect(() => {
    if (!photoId) {
      setUrl(null);
      return;
    }
    const cached = urlCache.get(photoId);
    if (cached) {
      setUrl(cached);
      return;
    }
    let cancelled = false;
    getPhoto(photoId)
      .then((blob) => {
        if (cancelled || !blob) return;
        const objectUrl = urlCache.get(photoId) ?? URL.createObjectURL(blob);
        urlCache.set(photoId, objectUrl);
        setUrl(objectUrl);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [photoId]);

  return url;
}

async function decode(file: Blob): Promise<ImageBitmap | HTMLImageElement> {
  try {
    // Honour EXIF orientation, so an upright phone photo stays upright.
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    // Older Safari: an <img> applies EXIF orientation itself.
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      return image;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

/** At most 1080px on the long side, JPEG 0.75. The original file is never stored. */
export async function shrinkPhoto(file: Blob): Promise<Blob> {
  const source = await decode(file);
  const width = source.width;
  const height = source.height;
  const scale = Math.min(1, MAX_EDGE / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No canvas");
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  if ("close" in source) source.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Encode failed"))),
      "image/jpeg",
      JPEG_QUALITY,
    ),
  );
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  return (await fetch(dataUrl)).blob();
}
