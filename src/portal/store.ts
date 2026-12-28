import { useSyncExternalStore } from 'react';
import { startingData, type Homework, type HomeworkState, type PortalData, type Student } from './portalData';

/**
 * One store for the whole portal, shared by the admin and the students.
 *
 * It is saved in this browser only. A server can replace `read` and `write`
 * without changing any screen.
 */
const DATA_KEY = 'hq-portal-data';
const SESSION_KEY = 'hq-portal-session';

export type PortalSession = { role: 'student' | 'teacher'; studentId?: string; preview?: boolean };

export const isPortalData = (value: unknown): value is PortalData => {
  const v = value as PortalData;
  return !!v && v.version === 1 && [v.students, v.modules, v.schedule, v.tests, v.notes, v.homework, v.quiz, v.recordings].every(Array.isArray);
};

function read(): PortalData {
  try {
    const saved = JSON.parse(localStorage.getItem(DATA_KEY) ?? 'null');
    if (isPortalData(saved)) return saved;
  } catch {
    /* fall through to the starting data */
  }
  return startingData();
}

let data = read();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((fn) => fn());

export function replaceData(next: PortalData) {
  localStorage.setItem(DATA_KEY, JSON.stringify(next));
  data = next;
  emit();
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
export const getData = () => data;
export const resetData = () => replaceData(startingData());

// An admin tab and a student tab in the same browser stay in step.
window.addEventListener('storage', (e) => {
  if (e.key !== DATA_KEY) return;
  data = read();
  emit();
});

export const useData = () =>
  useSyncExternalStore((fn) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }, getData);

export const uid = () => Math.random().toString(36).slice(2, 10);

export function loadSession(): PortalSession | null {
  try {
    const s = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? 'null') as PortalSession | null;
    if (s?.role === 'teacher') return s;
    return s?.studentId && data.students.some((x) => x.id === s.studentId) ? s : null;
  } catch {
    return null;
  }
}
export function saveSession(session: PortalSession | null) {
  if (session) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else sessionStorage.removeItem(SESSION_KEY);
}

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
