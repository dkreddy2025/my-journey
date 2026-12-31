import { doc, getDoc, setDoc } from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, isFirebaseConfigured, storage } from '../firebase';
import type { AuthUser } from '../types/lifeos';
import { uid } from './ist';

export interface CustomCertificateMeta {
  id: string;
  title: string;
  issuer: string;
  filename: string;
  size: number;
  uploadedAt: string;
  mode: 'local' | 'firebase';
  remoteUrl?: string;
  storagePath?: string;
}

interface LocalCertRecord extends CustomCertificateMeta {
  blob: Blob;
}

const DB_NAME = 'sanchika-certificates-db';
const STORE_NAME = 'certificates';
const DB_VERSION = 1;

let dbPromise: Promise<IDBDatabase> | null = null;

function openCertDB(): Promise<IDBDatabase> {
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

export async function loadCustomCertificates(
  user: AuthUser | null
): Promise<{ meta: CustomCertificateMeta; url: string; isObjectUrl: boolean }[]> {
  if (user?.mode === 'firebase' && isFirebaseConfigured && db) {
    try {
      const snap = await getDoc(doc(db, 'users', user.uid, 'data', 'lifeos'));
      const list = (snap.exists() ? (snap.data() as { customCertificates?: CustomCertificateMeta[] }).customCertificates : null) || [];
      return list
        .filter((c) => Boolean(c.remoteUrl))
        .map((meta) => ({ meta, url: meta.remoteUrl!, isObjectUrl: false }));
    } catch {
      // fall through to IndexedDB
    }
  }

  try {
    const idb = await openCertDB();
    const rows = await new Promise<LocalCertRecord[]>((resolve) => {
      const tx = idb.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve((req.result as LocalCertRecord[]) || []);
      req.onerror = () => resolve([]);
    });
    return rows
      .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))
      .map((rec) => ({
        meta: {
          id: rec.id,
          title: rec.title,
          issuer: rec.issuer,
          filename: rec.filename,
          size: rec.size,
          uploadedAt: rec.uploadedAt,
          mode: 'local',
        },
        url: URL.createObjectURL(rec.blob),
        isObjectUrl: true,
      }));
  } catch {
    return [];
  }
}

export async function saveCustomCertificate(
  file: File,
  title: string,
  issuer: string,
  user: AuthUser | null
): Promise<{ meta: CustomCertificateMeta; url: string; isObjectUrl: boolean }> {
  const id = uid('cert');
  const uploadedAt = new Date().toISOString();
  const cleanTitle = title.trim() || file.name.replace(/\.pdf$/i, '');
  const cleanIssuer = issuer.trim() || 'Uploaded Certificate';

  if (user?.mode === 'firebase' && isFirebaseConfigured && storage && db) {
    const storagePath = `users/${user.uid}/certificates/${id}.pdf`;
    const fileRef = ref(storage, storagePath);
    await uploadBytes(fileRef, file, {
      contentType: 'application/pdf',
      customMetadata: { title: cleanTitle, originalName: file.name },
    });
    const remoteUrl = await getDownloadURL(fileRef);
    const meta: CustomCertificateMeta = {
      id,
      title: cleanTitle,
      issuer: cleanIssuer,
      filename: file.name,
      size: file.size,
      uploadedAt,
      mode: 'firebase',
      remoteUrl,
      storagePath,
    };
    const stateRef = doc(db, 'users', user.uid, 'data', 'lifeos');
    const snap = await getDoc(stateRef);
    const existing =
      (snap.exists()
        ? (snap.data() as { customCertificates?: CustomCertificateMeta[] }).customCertificates
        : null) || [];
    await setDoc(stateRef, { customCertificates: [meta, ...existing] }, { merge: true });
    return { meta, url: remoteUrl, isObjectUrl: false };
  }

  const blob = new Blob([await file.arrayBuffer()], { type: 'application/pdf' });
  const record: LocalCertRecord = {
    id,
    title: cleanTitle,
    issuer: cleanIssuer,
    filename: file.name,
    size: file.size,
    uploadedAt,
    mode: 'local',
    blob,
  };
  const idb = await openCertDB();
  await new Promise<void>((resolve, reject) => {
    const tx = idb.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  return {
    meta: {
      id: record.id,
      title: record.title,
      issuer: record.issuer,
      filename: record.filename,
      size: record.size,
      uploadedAt: record.uploadedAt,
      mode: 'local',
    },
    url: URL.createObjectURL(blob),
    isObjectUrl: true,
  };
}

export async function deleteCustomCertificate(
  meta: CustomCertificateMeta,
  user: AuthUser | null
): Promise<void> {
  if (user?.mode === 'firebase' && isFirebaseConfigured && storage && db) {
    if (meta.storagePath) {
      try {
        await deleteObject(ref(storage, meta.storagePath));
      } catch {
        // ignore missing object
      }
    }
    try {
      const stateRef = doc(db, 'users', user.uid, 'data', 'lifeos');
      const snap = await getDoc(stateRef);
      const existing =
        (snap.exists()
          ? (snap.data() as { customCertificates?: CustomCertificateMeta[] }).customCertificates
          : null) || [];
      await setDoc(
        stateRef,
        { customCertificates: existing.filter((c) => c.id !== meta.id) },
        { merge: true }
      );
    } catch {
      // ignore
    }
  }

  try {
    const idb = await openCertDB();
    await new Promise<void>((resolve) => {
      const tx = idb.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(meta.id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}
