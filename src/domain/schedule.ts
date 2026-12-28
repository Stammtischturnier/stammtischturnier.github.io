import type { Match, Settings } from './types';
import { isFinished } from './types';

export const sortByNr = <T extends Match>(ms: T[]): T[] => [...ms].sort((a, b) => a.nr - b.nr);

/** Turnierbeginn als Zeitstempel (Datum TT.MM.JJJJ + Startzeit, Ortszeit des Geräts); null, wenn eins fehlt */
export function startTimestamp(s: Settings): number | null {
  const d = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s.date);
  if (!d || s.startMinutes === null) return null;
  return new Date(Number(d[3]), Number(d[2]) - 1, Number(d[1]), 0, s.startMinutes).getTime();
}

/** z. B. „ca. 15 Min. Verzug“ oder „ca. 10 Min. früher als geplant“ */
export const delayLabel = (delay: number): string =>
  `ca. ${Math.abs(delay)} Min. ${delay > 0 ? 'Verzug' : 'früher als geplant'}`;

export function formatTime(min: number | null): string {
  if (min === null) return '–';
  const t = ((min % 1440) + 1440) % 1440;
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}

export function findLive(sorted: Match[]): number | null {
  const i = sorted.findIndex((x) => !isFinished(x));
  return i === -1 ? null : i;
}

export function findNext(sorted: Match[], live: number | null, count = 2): number[] {
  if (live === null) return [];
  const out: number[] = [];
  for (let i = live + 1; i < sorted.length && out.length < count; i++) if (!isFinished(sorted[i])) out.push(i);
  return out;
}

export function findLast(sorted: Match[]): number | null {
  for (let i = sorted.length - 1; i >= 0; i--) if (isFinished(sorted[i])) return i;
  return null;
}
