import { describe, expect, it } from 'vitest';
import {
  addDay,
  currentStreak,
  dayKey,
  isDaily,
} from '@/entities/practice/model/daily.ts';

const at = (y: number, m: number, d: number, h = 12) =>
  new Date(y, m - 1, d, h).getTime();

describe('daily streak', () => {
  it('starts a streak of 1 on the first practice', () => {
    expect(addDay(undefined, at(2026, 3, 10))).toEqual({
      day: '2026-03-10',
      streak: 1,
    });
  });

  it('counts the same day once', () => {
    const d = addDay(undefined, at(2026, 3, 10, 9));
    expect(addDay(d, at(2026, 3, 10, 22))).toEqual({
      day: '2026-03-10',
      streak: 1,
    });
  });

  it('grows the streak on the next day, across a month end', () => {
    const d = addDay(undefined, at(2026, 3, 31));
    expect(addDay(d, at(2026, 4, 1))).toEqual({
      day: '2026-04-01',
      streak: 2,
    });
  });

  it('restarts the streak after a missed day', () => {
    const d = { day: '2026-03-10', streak: 7 };
    expect(addDay(d, at(2026, 3, 12)).streak).toBe(1);
  });

  it('shows the streak until the end of the next day', () => {
    const d = { day: '2026-03-10', streak: 7 };
    expect(currentStreak(d, at(2026, 3, 10))).toBe(7);
    expect(currentStreak(d, at(2026, 3, 11))).toBe(7);
    expect(currentStreak(d, at(2026, 3, 12))).toBe(0);
  });

  it('formats local dates and validates stored data', () => {
    expect(dayKey(at(2026, 1, 5))).toBe('2026-01-05');
    expect(isDaily({ day: '2026-01-05', streak: 1 })).toBe(true);
    expect(isDaily({ day: 'x', streak: 1 })).toBe(false);
    expect(isDaily({ day: '2026-01-05', streak: 0 })).toBe(false);
  });
});
