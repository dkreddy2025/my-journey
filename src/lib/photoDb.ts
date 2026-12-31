import type { PhotoMeta } from '../types/lifeos';
import { uid } from './ist';

const DB_NAME = 'personal-life-os-2027-photos';
const STORE_NAME = 'photos';
const DB_VERSION = 1;

let dbPromise: Promise<IDBDatabase> | null = null;

function openPhotoDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

interface StoredPhotoRecord {
  id: string;
  dataUrl: string;
  name: string;
  mimeType: string;
  size: number;
  createdAt: string;
}

function readFileAsCompressedDataUrl(file: File, maxDimension = 1280, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const rawUrl = reader.result as string;
      const img = new Image();
      img.onerror = () => resolve(rawUrl); // fallback to raw if browser cannot re-encode
      img.onload = () => {
        let { width, height } = img;
        if (width <= maxDimension && height <= maxDimension && file.size < 450_000) {
          resolve(rawUrl);
          return;
        }
        const scale = Math.min(1, maxDimension / Math.max(width, height));
        width = Math.round(width * scale);
        height = Math.round(height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const outType = file.type === 'image/png' && file.size < 700_000 ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(outType, quality));
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export async function savePhotoFile(file: File): Promise<{ meta: PhotoMeta; dataUrl: string }> {
  const id = uid('img');
  const dataUrl = await readFileAsCompressedDataUrl(file);
  const createdAt = new Date().toISOString();
  const meta: PhotoMeta = {
    id,
    name: file.name,
    mimeType: file.type || 'image/jpeg',
    size: file.size,
    createdAt,
  };

  try {
    const db = await openPhotoDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put({
        ...meta,
        dataUrl,
      } satisfies StoredPhotoRecord);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Gracefully fall back to returning remote/inline URL if IndexedDB is blocked
    meta.remoteUrl = dataUrl;
  }

  return { meta, dataUrl };
}

export async function getPhotoDataUrl(photo: PhotoMeta): Promise<string | null> {
  if (photo.remoteUrl) return photo.remoteUrl;
  try {
    const db = await openPhotoDB();
    return await new Promise<string | null>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(photo.id);
      req.onsuccess = () => {
        const rec = req.result as StoredPhotoRecord | undefined;
        resolve(rec?.dataUrl ?? null);
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function deletePhotoById(id: string): Promise<void> {
  try {
    const db = await openPhotoDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

export async function exportAllPhotos(): Promise<Record<string, StoredPhotoRecord>> {
  const out: Record<string, StoredPhotoRecord> = {};
  try {
    const db = await openPhotoDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const rows = (req.result || []) as StoredPhotoRecord[];
        for (const r of rows) out[r.id] = r;
        resolve();
      };
      req.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
  return out;
}

export async function importPhotos(records: Record<string, StoredPhotoRecord>): Promise<void> {
  try {
    const db = await openPhotoDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      for (const rec of Object.values(records)) {
        if (rec?.id && rec?.dataUrl) {
          store.put(rec);
        }
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}
