import { doc, getDoc, setDoc, deleteField } from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, isFirebaseConfigured, storage } from './firebase';
import type { AuthUser } from '../types/lifeos';

export interface StoredResumeMeta {
  name: string;
  size: number;
  updatedAt: string; // ISO string
  mode: 'local' | 'firebase';
  remoteUrl?: string;
  storagePath?: string;
}

interface LocalResumeRecord extends StoredResumeMeta {
  id: string;
  blob: Blob;
}

const DB_NAME = 'personal-life-os-2027-resume';
const STORE_NAME = 'resumes';
const RECORD_ID = 'current_resume';
const DB_VERSION = 1;

let dbPromise: Promise<IDBDatabase> | null = null;

function openResumeDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const idb = req.result;
      if (!idb.objectStoreNames.contains(STORE_NAME)) {
        idb.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function putLocalResume(record: LocalResumeRecord): Promise<void> {
  const idb = await openResumeDB();
  await new Promise<void>((resolve, reject) => {
    const tx = idb.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function getLocalResumeRecord(): Promise<LocalResumeRecord | null> {
  try {
    const idb = await openResumeDB();
    return await new Promise<LocalResumeRecord | null>((resolve) => {
      const tx = idb.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(RECORD_ID);
      req.onsuccess = () => resolve((req.result as LocalResumeRecord | undefined) ?? null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function removeLocalResumeRecord(): Promise<void> {
  try {
    const idb = await openResumeDB();
    await new Promise<void>((resolve) => {
      const tx = idb.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(RECORD_ID);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

export async function loadStoredResume(
  user: AuthUser | null
): Promise<{ meta: StoredResumeMeta; url: string; isObjectUrl: boolean } | null> {
  // Firebase mode: load metadata from Firestore
  if (user?.mode === 'firebase' && isFirebaseConfigured && db) {
    try {
      const snap = await getDoc(doc(db, 'users', user.uid, 'data', 'lifeos'));
      const data = snap.exists() ? (snap.data() as { resumeMeta?: StoredResumeMeta }) : null;
      if (data?.resumeMeta?.remoteUrl) {
        return {
          meta: data.resumeMeta,
          url: data.resumeMeta.remoteUrl,
          isObjectUrl: false,
        };
      }
    } catch {
      // fall through to local IndexedDB check
    }
  }

  // Local mode fallback: IndexedDB
  const local = await getLocalResumeRecord();
  if (!local) return null;
  const objectUrl = URL.createObjectURL(local.blob);
  return {
    meta: {
      name: local.name,
      size: local.size,
      updatedAt: local.updatedAt,
      mode: 'local',
    },
    url: objectUrl,
    isObjectUrl: true,
  };
}

export async function saveResumePdf(
  file: File,
  user: AuthUser | null
): Promise<{ meta: StoredResumeMeta; url: string; isObjectUrl: boolean }> {
  const updatedAt = new Date().toISOString();

  // Firebase mode: upload to users/{uid}/resume.pdf in Firebase Storage + save metadata in Firestore
  if (user?.mode === 'firebase' && isFirebaseConfigured && storage && db) {
    const storagePath = `users/${user.uid}/resume.pdf`;
    const fileRef = ref(storage, storagePath);
    await uploadBytes(fileRef, file, {
      contentType: 'application/pdf',
      customMetadata: { originalName: file.name },
    });
    const remoteUrl = await getDownloadURL(fileRef);
    const meta: StoredResumeMeta = {
      name: file.name,
      size: file.size,
      updatedAt,
      mode: 'firebase',
      remoteUrl,
      storagePath,
    };
    await setDoc(doc(db, 'users', user.uid, 'data', 'lifeos'), { resumeMeta: meta }, { merge: true });
    return { meta, url: remoteUrl, isObjectUrl: false };
  }

  // Local mode: persist PDF Blob in IndexedDB
  const blob = new Blob([await file.arrayBuffer()], { type: 'application/pdf' });
  const record: LocalResumeRecord = {
    id: RECORD_ID,
    name: file.name,
    size: file.size,
    updatedAt,
    mode: 'local',
    blob,
  };
  await putLocalResume(record);
  const url = URL.createObjectURL(blob);
  return {
    meta: {
      name: record.name,
      size: record.size,
      updatedAt: record.updatedAt,
      mode: 'local',
    },
    url,
    isObjectUrl: true,
  };
}

export async function deleteStoredResume(user: AuthUser | null): Promise<void> {
  if (user?.mode === 'firebase' && isFirebaseConfigured && storage && db) {
    try {
      await deleteObject(ref(storage, `users/${user.uid}/resume.pdf`));
    } catch {
      // file may not exist in storage
    }
    try {
      await setDoc(doc(db, 'users', user.uid, 'data', 'lifeos'), { resumeMeta: deleteField() }, { merge: true });
    } catch {
      // ignore
    }
  }
  await removeLocalResumeRecord();
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
