// Cross-app statistics, derived from stored progress and word statuses. Pure TypeScript:
// nothing here is stored, so it never gets out of step with the data it reads.
import {
  DAILY_GOAL,
  TOP_BOX,
  dayKey,
  pendingMistakes,
} from '@/entities/practice/index.ts';
import type { Grade, MistakeFormat } from '@/entities/practice/index.ts';
import type { HskWord } from '@/entities/hanzi/index.ts';
import type { DayActivity, Progress } from '@/entities/practice/index.ts';
import type { WordStatuses } from '@/entities/vocabulary/index.ts';

const HAN = /\p{Script=Han}/u;

// Quiz box from which an item counts as remembered: its next review is a week or more away.
export const REMEMBERED_BOX = 3;

export type WordPractice = {
  written?: Grade; // lowest best grade over the word's characters, once all are written
  box?: number; // quiz box of the word itself, 0..TOP_BOX
};

export function wordPractice(p: Progress, word: string): WordPractice {
  const grades = [...word]
    .filter((c) => HAN.test(c))
    .map((c) => p.chars[c]?.best);
  const written =
    grades.length > 0 && grades.every((g) => g !== undefined)
      ? (Math.min(...grades) as Grade)
      : undefined;
  return { written, box: p.srs?.[word]?.box };
}

export type WordStats = {
  total: number;
  known: number;
  learning: number;
  fresh: number; // status New
  written: number; // every character written
  remembered: number; // quiz box >= REMEMBERED_BOX
};

export function wordStats(
  p: Progress,
  statuses: WordStatuses,
  words: readonly HskWord[],
): WordStats {
  const s: WordStats = {
    total: words.length,
    known: 0,
    learning: 0,
    fresh: 0,
    written: 0,
    remembered: 0,
  };
  for (const { w } of words) {
    const status = statuses[w];
    if (status === 'known') s.known++;
    else if (status === 'learning') s.learning++;
    else s.fresh++;
    const { written, box } = wordPractice(p, w);
    if (written) s.written++;
    if (box !== undefined && box >= REMEMBERED_BOX) s.remembered++;
  }
  return s;
}

export type CharSummary = {
  char: string;
  best: Grade;
  attempts: number;
  mistakes: number;
  lastAt: number;
};

const charList = (p: Progress): CharSummary[] =>
  Object.entries(p.chars).map(([char, c]) => ({ char, ...c }));

export function charStats(p: Progress, levelChars: readonly string[]) {
  const all = charList(p);
  return {
    written: all.length,
    mastered: all.filter((c) => c.best === 3).length,
    levelWritten: levelChars.filter((c) => p.chars[c]).length,
    levelTotal: levelChars.length,
  };
}

// The characters written last, newest first.
export const recentChars = (p: Progress, n: number) =>
  charList(p)
    .filter((c) => c.lastAt > 0)
    .sort((a, b) => b.lastAt - a.lastAt)
    .slice(0, n);

// Characters worth writing again: best grade below three stars, the weakest first, then
// those with the most mistakes per attempt.
export const weakChars = (p: Progress, n: number) =>
  charList(p)
    .filter((c) => c.best < 3)
    .sort(
      (a, b) =>
        a.best - b.best ||
        b.mistakes / Math.max(1, b.attempts) -
          a.mistakes / Math.max(1, a.attempts) ||
        b.lastAt - a.lastAt,
    )
    .slice(0, n);

export type CalendarDay = { day: string; activity?: DayActivity };

// The last `weeks` whole weeks up to today, Monday first, as columns of seven days.
// Days after today (rest of this week) are left out of the last column.
export function activityCalendar(
  p: Progress,
  now: number,
  weeks: number,
): CalendarDay[][] {
  const today = new Date(now);
  const weekday = (today.getDay() + 6) % 7; // Monday 0 … Sunday 6
  const start = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() - weekday - 7 * (weeks - 1),
  );
  const columns: CalendarDay[][] = [];
  for (let w = 0; w < weeks; w++) {
    const column: CalendarDay[] = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date(
        start.getFullYear(),
        start.getMonth(),
        start.getDate() + 7 * w + d,
      );
      if (date.getTime() > now) break;
      const day = dayKey(date.getTime());
      column.push({ day, activity: p.history?.[day] });
    }
    columns.push(column);
  }
  return columns;
}

// Totals over the days a calendar shows, so the summary always matches what is drawn.
export function activityTotals(calendar: readonly CalendarDay[][]) {
  const totals = { activeDays: 0, xp: 0, chars: 0, answers: 0 };
  for (const { activity: a } of calendar.flat()) {
    if (!a) continue;
    if (a.xp || a.chars || a.answers) totals.activeDays++;
    totals.xp += a.xp;
    totals.chars += a.chars;
    totals.answers += a.answers;
  }
  return totals;
}

// Calendar shade 0..4 from a day's XP, against the daily goal.
export function activityLevel(a: DayActivity | undefined, goal: number) {
  const xp = a?.xp ?? 0;
  if (xp <= 0) return 0;
  if (xp < goal / 2) return 1;
  if (xp < goal) return 2;
  if (xp < goal * 2) return 3;
  return 4;
}

// Items in each spaced repetition box, 0..TOP_BOX, characters and words apart.
export function srsBoxes(p: Progress) {
  const boxes = Array.from({ length: TOP_BOX + 1 }, () => ({
    chars: 0,
    words: 0,
  }));
  for (const [item, { box }] of Object.entries(p.srs ?? {})) {
    const slot = boxes[box];
    if (!slot) continue;
    if ([...item].length === 1) slot.chars++;
    else slot.words++;
  }
  return boxes;
}

// Items falling due on each of the next `days` local days; overdue ones count for today.
export function reviewForecast(p: Progress, now: number, days = 7) {
  const today = new Date(now);
  const forecast = Array.from({ length: days }, (_, i) => ({
    day: dayKey(
      new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() + i,
      ).getTime(),
    ),
    count: 0,
  }));
  const index = new Map(forecast.map((f, i) => [f.day, i]));
  for (const { due } of Object.values(p.srs ?? {})) {
    const i = due <= now ? 0 : index.get(dayKey(due));
    if (i !== undefined) forecast[i]!.count++;
  }
  return forecast;
}

// XP of each week of a calendar, oldest first, from the same days the calendar draws.
export const weeklyXp = (calendar: readonly CalendarDay[][]) =>
  calendar.map((week) => ({
    start: week[0]?.day ?? '',
    xp: week.reduce((sum, { activity }) => sum + (activity?.xp ?? 0), 0),
  }));

const nextDay = (day: string) => {
  const [y, m, d] = day.split('-').map(Number);
  return dayKey(new Date(y!, m! - 1, d! + 1).getTime());
};

// Records over the kept history: the longest run of days with XP, days at the daily goal,
// and XP this calendar week against the week before.
export function historyRecords(p: Progress, now: number) {
  const days = Object.entries(p.history ?? {})
    .filter(([, a]) => a.xp > 0)
    .map(([day]) => day)
    .sort();
  let best = 0;
  let run = 0;
  let prev: string | undefined;
  for (const day of days) {
    run = prev !== undefined && nextDay(prev) === day ? run + 1 : 1;
    best = Math.max(best, run);
    prev = day;
  }
  const [lastWeek, thisWeek] = weeklyXp(activityCalendar(p, now, 2));
  return {
    // History keeps a year only; the stored streak may be longer.
    bestStreak: Math.max(best, p.daily?.streak ?? 0),
    goalDays: Object.values(p.history ?? {}).filter((a) => a.xp >= DAILY_GOAL)
      .length,
    thisWeekXp: thisWeek?.xp ?? 0,
    lastWeekXp: lastWeek?.xp ?? 0,
  };
}

// Rounds compared for the accuracy trend: the first ones kept against the latest ones.
export const TREND_ROUNDS = 5;

const ratio = (tries: readonly { right: number; total: number }[]) => {
  const total = tries.reduce((sum, t) => sum + t.total, 0);
  return total ? tries.reduce((sum, t) => sum + t.right, 0) / total : undefined;
};

// Right answers out of all questions in the class practice rounds kept, and how the latest
// rounds compare with the first ones (undefined until there are enough rounds to compare).
export function practiceAccuracy(p: Progress) {
  const tries = Object.values(p.classPracticeStats ?? {})
    .flatMap((s) => s.tries)
    .sort((a, b) => a.at - b.at);
  const first = ratio(tries.slice(0, TREND_ROUNDS));
  const latest = ratio(tries.slice(-TREND_ROUNDS));
  return {
    rounds: tries.length,
    accuracy: ratio(tries),
    trend:
      tries.length >= 2 * TREND_ROUNDS &&
      first !== undefined &&
      latest !== undefined
        ? latest - first
        : undefined,
  };
}

// Mistakes still to review, by kind of question, the most first.
export function mistakesByFormat(p: Progress) {
  const counts = new Map<MistakeFormat, number>();
  for (const [, { format }] of pendingMistakes(p.mistakes))
    counts.set(format, (counts.get(format) ?? 0) + 1);
  return [...counts]
    .map(([format, count]) => ({ format, count }))
    .sort((a, b) => b.count - a.count);
}
