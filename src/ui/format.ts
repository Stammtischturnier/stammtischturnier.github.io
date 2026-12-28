export const clock = (ts: number): string =>
  new Date(ts).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });

const unit = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;

/** Restzeit in den zwei größten sinnvollen Einheiten */
export function countdown(ms: number): string {
  if (ms <= 0) return 'Gleich geht’s los!';
  const s = Math.ceil(ms / 1000);
  const [d, h, min] = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60];
  if (d) return `Noch ${unit(d, 'Tag', 'Tage')}, ${unit(h, 'Stunde', 'Stunden')}`;
  if (h) return `Noch ${unit(h, 'Stunde', 'Stunden')}, ${unit(min, 'Minute', 'Minuten')}`;
  return `Noch ${unit(min, 'Minute', 'Minuten')}, ${unit(s % 60, 'Sekunde', 'Sekunden')}`;
}
