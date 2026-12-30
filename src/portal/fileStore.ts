import { useCallback, useEffect, useState } from 'react';
import { supabase, throwIf } from '../lib/supabase';

/**
 * Uploaded files, kept in Supabase Storage.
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
  blob?: Blob;
  path: string;
};

export const MAX_BYTES = 20 * 1024 * 1024;
export const ACCEPT = '.pdf,.jpg,.jpeg,.png,.webp,.heic,.doc,.docx';
const CHANGED = 'hq-files-changed';
const BUCKET = 'portal-files';

const MIME: Record<string, string> = {
  pdf: 'application/pdf',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  heic: 'image/heic',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

const changed = () => window.dispatchEvent(new Event(CHANGED));

function storagePath(group: string, id: string, name: string) {
  const safe = name.replace(/[^\w.\-]+/g, '_');
  return `${group.split(':').join('/')}/${id}-${safe}`;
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
  const id = crypto.randomUUID();
  const path = storagePath(meta.group, id, file.name);
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  const mime = file.type || MIME[ext] || 'application/octet-stream';
  const uploaded = await supabase.storage.from(BUCKET).upload(path, file, { contentType: mime, upsert: false });
  throwIf(uploaded.error);
  const { data: auth } = await supabase.auth.getUser();
  const saved = await supabase.from('portal_files').insert({
    id,
    group_key: meta.group,
    title: meta.title?.trim() || file.name.replace(/\.[^.]+$/, ''),
    note: meta.note?.trim() ?? '',
    original_name: file.name,
    storage_path: path,
    mime,
    size_bytes: file.size,
    uploaded_by: auth.user?.id ?? null,
  });
  if (saved.error) {
    await supabase.storage.from(BUCKET).remove([path]);
    throwIf(saved.error);
  }
  changed();
}

export async function renameFile(file: StoredFile, title: string, note: string) {
  throwIf((await supabase.from('portal_files').update({ title, note }).eq('id', file.id)).error);
  changed();
}

async function listFiles() {
  const { data, error } = await supabase.from('portal_files').select('*').order('created_at');
  throwIf(error);
  return (data ?? []).map((row) => ({
    id: row.id,
    group: row.group_key,
    title: row.title,
    note: row.note,
    name: row.original_name,
    size: row.size_bytes,
    createdAt: Date.parse(row.created_at),
    path: row.storage_path,
  })) satisfies StoredFile[];
}

/** Clears the files of something that was deleted, such as a student. */
export async function removeFilesWhere(match: (group: string) => boolean) {
  const all = await listFiles();
  for (const file of all.filter((item) => match(item.group))) await removeFile(file.id, false);
  changed();
}

export async function removeFile(id: string, notify = true) {
  const { data, error } = await supabase.from('portal_files').select('storage_path').eq('id', id).maybeSingle();
  throwIf(error);
  if (data?.storage_path) throwIf((await supabase.storage.from(BUCKET).remove([data.storage_path])).error);
  throwIf((await supabase.from('portal_files').delete().eq('id', id)).error);
  if (notify) changed();
}

export function useStoredFiles() {
  const [files, setFiles] = useState<StoredFile[]>([]);
  const refresh = useCallback(() => {
    listFiles()
      .then(setFiles)
      .catch(() => setFiles([]));
  }, []);
  useEffect(() => {
    refresh();
    window.addEventListener(CHANGED, refresh);
    window.addEventListener('focus', refresh);
    return () => {
      window.removeEventListener(CHANGED, refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [refresh]);
  return files;
}

export async function fileBlob(file: StoredFile) {
  if (file.blob) return file.blob;
  const downloaded = await supabase.storage.from(BUCKET).download(file.path);
  throwIf(downloaded.error);
  if (!downloaded.data) throw new Error('The file could not be opened.');
  return downloaded.data;
}

export async function saveToDevice(file: StoredFile) {
  const blob = await fileBlob(file);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export const readableSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
