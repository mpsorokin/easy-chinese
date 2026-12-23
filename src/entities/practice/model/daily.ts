// The streak of days in a row with practice. Pure TypeScript; days are local
// calendar dates.

import { DAY_MS } from '@/entities/practice/model/srs.ts';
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

// Day keys as whole numbers, so consecutive days differ by 1.
const dayNumber = (day: string) => Math.round(Date.parse(day) / DAY_MS);

// The streaks of two devices: the days in a row up to the later day, counting the days of
// both streaks and of `history` (the merged calendar), each once. Without the calendar the
// result of three devices would depend on the order they are merged in.
export function mergeDaily(
  a: Daily,
  b: Daily,
  history: Readonly<Record<string, unknown>> = {},
): Daily {
  const day = a.day >= b.day ? a.day : b.day;
  const last = dayNumber(day);
  const runs = [a, b].map((d) => ({
    from: dayNumber(d.day) - d.streak + 1,
    to: dayNumber(d.day),
  }));
  const days = new Set(Object.keys(history).map(dayNumber));
  let first = last; // the earliest day of the run so far
  for (;;) {
    const before = first - 1;
    const run = runs.find(({ from, to }) => from <= before && before <= to);
    if (run) first = run.from;
    else if (days.has(before)) first = before;
    else break;
  }
  const own = runs.filter(({ to }) => to === last).map(({ from }) => from);
  return { day, streak: last - Math.min(first, ...own) + 1 };
}

// The streak once the days in `gone` no longer count: the last run of days left in it.
export function withoutDays(
  daily: Daily,
  gone: Iterable<string>,
): Daily | undefined {
  const lost = new Set([...gone].map(dayNumber));
  const end = dayNumber(daily.day);
  const start = end - daily.streak + 1;
  let last = end;
  while (last >= start && lost.has(last)) last--;
  if (last < start) return undefined;
  let first = last;
  while (first > start && !lost.has(first - 1)) first--;
  return {
    day: new Date(last * DAY_MS).toISOString().slice(0, 10),
    streak: last - first + 1,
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
