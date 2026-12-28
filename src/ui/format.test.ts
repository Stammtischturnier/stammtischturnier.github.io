import { describe, expect, it } from 'vitest';
import { clock, countdown, stamp } from './format';

describe('clock', () => {
  it('zeigt Stunden und Minuten zweistellig', () => {
    expect(clock(new Date(2026, 9, 10, 20, 57).getTime())).toBe('20:57');
    expect(clock(new Date(2026, 9, 10, 9, 5).getTime())).toBe('09:05');
  });
});

describe('stamp', () => {
  it('nennt das Datum nur an einem anderen Tag', () => {
    const at = new Date(2026, 11, 28, 14, 5).getTime();
    expect(stamp(at, new Date(2026, 11, 28, 20, 0).getTime())).toBe('14:05');
    expect(stamp(at, new Date(2027, 0, 2, 9, 0).getTime())).toBe('28.12. 14:05');
  });
});

describe('countdown', () => {
  const H = 3_600_000;
  it('zeigt die zwei größten Einheiten mit richtiger Einzahl', () => {
    expect(countdown(4 * 24 * H + 20 * H)).toBe('Noch 4 Tage, 20 Stunden');
    expect(countdown(25 * H)).toBe('Noch 1 Tag, 1 Stunde');
    expect(countdown(2 * H + 60_000)).toBe('Noch 2 Stunden, 1 Minute');
    expect(countdown(31_000)).toBe('Noch 31 Sekunden');
    expect(countdown(61_000)).toBe('Noch 1 Minute, 1 Sekunde');
  });
  it('endet bei null', () => {
    expect(countdown(0)).toBe('Gleich geht’s los!');
    expect(countdown(-5000)).toBe('Gleich geht’s los!');
  });
});
