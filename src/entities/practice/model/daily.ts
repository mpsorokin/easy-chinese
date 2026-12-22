// The streak of days in a row with practice. Pure TypeScript; days are local
// calendar dates.

import { isRecord, localDate } from '@/shared/lib/index.ts';

export type Daily = {
  day: string; // last day with practice, "YYYY-MM-DD"
  streak: number; // days in a row up to and including `day`
};

export const dayKey = (now: number) => localDate(now);

function yesterdayKey(now: number): string {
  const d = new Date(now);
  return localDate(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1));
}

// Counts the day of `now` as practised.
export function addDay(prev: Daily | undefined, now: number): Daily {
  const day = dayKey(now);
  if (prev?.day === day) return prev;
  const streak = prev?.day === yesterdayKey(now) ? prev.streak + 1 : 1;
  return { day, streak };
}

// Whole days from one day key to a later one.
const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

// The streaks of two devices: the later day, and one streak when the two runs of days touch
// or overlap. The same day on both counts once, so importing a backup twice adds nothing.
export function mergeDaily(a: Daily, b: Daily): Daily {
  const [last, first] = a.day >= b.day ? [a, b] : [b, a];
  const gap = daysBetween(first.day, last.day);
  return {
    day: last.day,
    streak:
      gap <= last.streak
        ? Math.max(last.streak, first.streak + gap)
        : last.streak,
  };
}

// The streak still counts until the end of the day after the last practice.
export const currentStreak = (d: Daily | undefined, now: number) =>
  d && (d.day === dayKey(now) || d.day === yesterdayKey(now)) ? d.streak : 0;

export const isDaily = (x: unknown): x is Daily => {
  if (!isRecord(x)) return false;
  return (
    typeof x.day === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(x.day) &&
    typeof x.streak === 'number' &&
    Number.isInteger(x.streak) &&
    x.streak >= 1
  );
};
