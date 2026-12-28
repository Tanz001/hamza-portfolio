import { useCallback, useEffect, useState } from 'react';

/**
 * Uploaded files, kept in this browser's IndexedDB.
 *
 * There is no server yet, so a file uploaded on one device is not visible on
 * another. To go live, keep these three functions and point them at real storage.
 */
export type StoredFile = {
  id: string;
  /** Where it belongs, for example "homework:hw-1", "submission:<student>:hw-1" or "tests:weekly". */
  group: string;
  title: string;
  note: string;
  name: string;
  size: number;
  createdAt: number;
  blob: Blob;
};

export const MAX_BYTES = 20 * 1024 * 1024;
export const ACCEPT = '.pdf,.jpg,.jpeg,.png,.webp,.heic,.doc,.docx';
const CHANGED = 'hq-files-changed';

function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('hq-portal', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('files', { keyPath: 'id' });
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction('files', mode);
      const request = work(tx.objectStore('files'));
      tx.oncomplete = () => {
        db.close();
        resolve(request.result);
      };
      tx.onabort = tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    };
  });
}

/** Returns a message for the user when the file cannot be accepted. */
export function checkFile(file: File): string | null {
  const ext = `.${file.name.split('.').pop()?.toLowerCase()}`;
  if (!ACCEPT.split(',').includes(ext)) return `${file.name} is not a PDF, photo or Word file.`;
  if (file.size > MAX_BYTES) return `${file.name} is larger than 20 MB.`;
  if (file.size === 0) return `${file.name} is empty.`;
  return null;
}

export async function addFile(file: File, meta: { group: string; title?: string; note?: string }) {
  await run('readwrite', (store) =>
    store.put({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      group: meta.group,
      title: meta.title?.trim() || file.name.replace(/\.[^.]+$/, ''),
      note: meta.note?.trim() ?? '',
      name: file.name,
      size: file.size,
      createdAt: Date.now(),
      blob: file,
    } satisfies StoredFile)
  );
  window.dispatchEvent(new Event(CHANGED));
}

export async function renameFile(file: StoredFile, title: string, note: string) {
  await run('readwrite', (store) => store.put({ ...file, title, note }));
  window.dispatchEvent(new Event(CHANGED));
}

/** Clears the files of something that was deleted, such as a student. */
export async function removeFilesWhere(match: (group: string) => boolean) {
  const all = await run<StoredFile[]>('readonly', (store) => store.getAll());
  for (const file of all.filter((f) => match(f.group))) await run('readwrite', (store) => store.delete(file.id));
  window.dispatchEvent(new Event(CHANGED));
}

export async function removeFile(id: string) {
  await run('readwrite', (store) => store.delete(id));
  window.dispatchEvent(new Event(CHANGED));
}

export function useStoredFiles() {
  const [files, setFiles] = useState<StoredFile[]>([]);
  const refresh = useCallback(() => {
    run<StoredFile[]>('readonly', (store) => store.getAll())
      .then((all) => setFiles(all.sort((a, b) => a.createdAt - b.createdAt)))
      .catch(() => setFiles([]));
  }, []);
  useEffect(() => {
    refresh();
    window.addEventListener(CHANGED, refresh);
    return () => window.removeEventListener(CHANGED, refresh);
  }, [refresh]);
  return files;
}

export function saveToDevice(file: StoredFile) {
  const url = URL.createObjectURL(file.blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export const readableSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
