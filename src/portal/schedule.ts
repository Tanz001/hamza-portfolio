import type { WeeklyClass } from './portalData';

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Next start of a weekly class. Times in portalData are GMT. A class counts until it ends. */
export function nextStart(item: WeeklyClass, now = new Date()): Date {
  const [h, m] = item.time.split(':').map(Number);
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), h, m));
  start.setUTCDate(start.getUTCDate() + ((item.day - start.getUTCDay() + 7) % 7));
  if (start.getTime() + item.minutes * 60_000 <= now.getTime()) start.setUTCDate(start.getUTCDate() + 7);
  return start;
}

export function nextClass(schedule: WeeklyClass[], now = new Date()) {
  return schedule
    .map((item) => ({ item, start: nextStart(item, now) }))
    .sort((a, b) => a.start.getTime() - b.start.getTime())
    .at(0);
}

export function untilText(start: Date, now = new Date()) {
  const mins = Math.round((start.getTime() - now.getTime()) / 60_000);
  if (mins <= 0) return 'On now';
  const d = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  const part = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;
  if (d) return `In ${part(d, 'day')}${h ? ` ${part(h, 'hour')}` : ''}`;
  if (h) return `In ${part(h, 'hour')}${mins % 60 ? ` ${mins % 60} min` : ''}`;
  return `In ${mins} min`;
}

export const localTime = (date: Date) =>
  date.toLocaleString('en-GB', { weekday: 'long', hour: '2-digit', minute: '2-digit' });
