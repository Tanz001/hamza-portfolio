import { useSyncExternalStore } from 'react';
import { supabase, supabaseConfigured, throwIf } from '../lib/supabase';
import { startingData, type Homework, type HomeworkState, type PortalData, type Student } from './portalData';
import { fetchPortalData, persistPortal } from './remote';

/**
 * One store for the whole portal, shared by the admin and the students.
 * Reads and writes go to Supabase. Screens keep using the same helpers.
 */
const PREVIEW_KEY = 'hq-portal-preview';

export type PortalSession = { role: 'student' | 'teacher'; studentId?: string; preview?: boolean };

const emptyData = (): PortalData => ({ ...startingData(), announcement: '', students: [], modules: [], schedule: [], tests: [], notes: [], homework: [], quiz: [], recordings: [] });

export const isPortalData = (value: unknown): value is PortalData => {
  const v = value as PortalData;
  return !!v && v.version === 1 && [v.students, v.modules, v.schedule, v.tests, v.notes, v.homework, v.quiz, v.recordings].every(Array.isArray);
};

let data = emptyData();
let committed = data;
let role: 'teacher' | 'student' | null = null;
let session: PortalSession | null = null;
let ready = false;
let saving: Promise<void> = Promise.resolve();
let timer = 0;
let lastSaveError: unknown = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((fn) => fn());

export const getData = () => data;
export const getSession = () => session;
export const portalReady = () => ready;

async function readProfile() {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data: profile, error } = await supabase.from('profiles').select('role, student_id, active').eq('id', auth.user.id).maybeSingle();
  throwIf(error);
  if (!profile?.active) return null;
  if (profile.role === 'teacher') return { role: 'teacher' as const };
  if (profile.role === 'student' && profile.student_id) return { role: 'student' as const, studentId: profile.student_id as string };
  return null;
}

function previewId() {
  try {
    return sessionStorage.getItem(PREVIEW_KEY);
  } catch {
    return null;
  }
}

export async function reloadPortal() {
  if (!supabaseConfigured) {
    data = emptyData();
    committed = data;
    emit();
    return;
  }
  const profile = await readProfile();
  role = profile?.role ?? null;
  if (!profile) {
    data = emptyData();
    committed = data;
    session = null;
    emit();
    return;
  }
  data = await fetchPortalData();
  committed = structuredClone(data);
  const preview = profile.role === 'teacher' ? previewId() : null;
  session = preview && data.students.some((student) => student.id === preview)
    ? { role: 'student', studentId: preview, preview: true }
    : profile.role === 'teacher'
      ? { role: 'teacher' }
      : { role: 'student', studentId: profile.studentId };
  emit();
}

export async function bootPortal() {
  try {
    await reloadPortal();
  } catch (error) {
    console.error(error);
    data = emptyData();
    committed = data;
    session = null;
  } finally {
    ready = true;
    emit();
  }
}

export async function signInPortal(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
  if (error) throw new Error('That email and password do not match. Ask Hamza if you need a reset, or open the demo below.');
  const profile = await readProfile();
  if (!profile) {
    await supabase.auth.signOut();
    throw new Error('This account is paused. Please message Hamza.');
  }
  sessionStorage.removeItem(PREVIEW_KEY);
  await reloadPortal();
  return session;
}

export async function signOutPortal() {
  sessionStorage.removeItem(PREVIEW_KEY);
  await supabase.auth.signOut();
  session = null;
  role = null;
  data = emptyData();
  committed = data;
  emit();
}

async function flush() {
  if (!role) return;
  const next = structuredClone(data);
  const previous = committed;
  if (JSON.stringify(previous) === JSON.stringify(next)) return;
  try {
    await persistPortal(previous, next, role);
    committed = next;
    lastSaveError = null;
  } catch (error) {
    console.error(error);
    await reloadPortal();
    throw error;
  }
}

function scheduleSave() {
  window.clearTimeout(timer);
  const wait = role === 'teacher' ? 350 : 0;
  saving = saving.then(() => new Promise<void>((resolve, reject) => {
    timer = window.setTimeout(() => {
      flush().then(resolve).catch(reject);
    }, wait);
  })).catch((error) => {
    lastSaveError = error;
    console.error(error);
  });
}

export async function waitForSave() {
  await saving;
  if (lastSaveError) {
    const error = lastSaveError;
    lastSaveError = null;
    throw error instanceof Error ? error : new Error('Could not save.');
  }
}

export async function setStudentPassword(id: string, password: string) {
  updateStudent(id, (student) => {
    student.code = password;
  });
  await waitForSave();
}

export async function changeOwnPassword(current: string, next: string) {
  if (session?.preview) throw new Error('Go back to the admin dashboard to change a password.');
  const { data: auth } = await supabase.auth.getUser();
  const email = auth.user?.email;
  if (!email) throw new Error('Sign in again, then change the password.');
  const check = await supabase.auth.signInWithPassword({ email, password: current });
  if (check.error) throw new Error('The current password is wrong.');
  const updated = await supabase.auth.updateUser({ password: next });
  if (updated.error) throw new Error(updated.error.message);
  if (role === 'student' && session?.studentId) {
    const { error } = await supabase.rpc('student_save_own_access_code', { p_code: next });
    if (error && !error.message.includes('Could not find the function') && !error.message.includes('schema cache')) {
      throw new Error(error.message);
    }
    const id = session.studentId;
    const student = data.students.find((item) => item.id === id);
    if (student) {
      student.code = next;
      committed = structuredClone(data);
      emit();
    }
  }
}

export function replaceData(next: PortalData) {
  data = next;
  emit();
  scheduleSave();
}
export function update(change: (draft: PortalData) => void) {
  const next = structuredClone(data);
  change(next);
  replaceData(next);
}
export const updateStudent = (id: string, change: (student: Student) => void) =>
  update((d) => {
    const student = d.students.find((s) => s.id === id);
    if (student) change(student);
  });
export const resetData = () => reloadPortal();

export const useData = () =>
  useSyncExternalStore((fn) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }, getData);

export const usePortalSession = () =>
  useSyncExternalStore((fn) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }, getSession);

export const uid = () => Math.random().toString(36).slice(2, 10);

export function loadSession(): PortalSession | null {
  return session;
}
export function saveSession(next: PortalSession | null) {
  if (next?.preview && next.studentId) sessionStorage.setItem(PREVIEW_KEY, next.studentId);
  else sessionStorage.removeItem(PREVIEW_KEY);
  if (next?.preview && next.studentId) session = next;
  else if (!next && session?.preview) session = { role: 'teacher' };
  else session = next;
  emit();
}

window.addEventListener('focus', () => {
  if (role && JSON.stringify(committed) === JSON.stringify(data)) void reloadPortal().catch((error) => console.error(error));
});

/* Small questions the screens ask about the data */
export const isFor = (item: { studentIds: string[] }, id: string) => !item.studentIds.length || item.studentIds.includes(id);
const NOT_STARTED: HomeworkState = { status: 'due', note: '', feedback: '', score: null, at: 0 };
export const homeworkState = (s: Student, id: string) => s.homework[id] ?? NOT_STARTED;
export const homeworkFor = (d: PortalData, s: Student): Homework[] => d.homework.filter((h) => isFor(h, s.id));
export const isLate = (h: Homework) => !!h.due && h.due < new Date().toISOString().slice(0, 10);
export const unread = (s: Student, from: 'student' | 'teacher') => s.messages.filter((m) => m.from === from && !m.read).length;
export function completion(d: PortalData, s: Student) {
  const all = d.modules.flatMap((m) => m.lessons);
  return all.length ? Math.round((all.filter((l) => s.lessonsDone.includes(l.id)).length / all.length) * 100) : 0;
}
export function moduleProgress(m: PortalData['modules'][number], s: Student) {
  return m.lessons.length ? Math.round((m.lessons.filter((l) => s.lessonsDone.includes(l.id)).length / m.lessons.length) * 100) : 0;
}
/** Late counts as attended. Null when no class has been recorded. */
export const attendanceRate = (s: Student) =>
  s.attendance.length ? Math.round((s.attendance.filter((a) => a.status !== 'Absent').length / s.attendance.length) * 100) : null;
export const toMark = (d: PortalData) =>
  d.students
    .flatMap((student) => homeworkFor(d, student).map((homework) => ({ student, homework, state: homeworkState(student, homework.id) })))
    .filter((x) => x.state.status === 'submitted')
    .sort((a, b) => a.state.at - b.state.at);

export const formatDate = (iso: string) =>
  iso ? new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }) : 'No due date';
export const formatTime = (at: number) =>
  new Date(at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
/** Only web addresses are ever used as links. */
export const safeLink = (link: string) => (/^https?:\/\//i.test(link.trim()) ? link.trim() : '');
