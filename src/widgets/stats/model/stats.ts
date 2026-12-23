// Cross-app statistics, derived from stored progress and word statuses. Pure TypeScript:
// nothing here is stored, so it never gets out of step with the data it reads.
import { dayKey, isMistakesKey } from '@/entities/practice/index.ts';
import type { Grade } from '@/entities/practice/index.ts';
import type { HskWord } from '@/entities/hanzi/index.ts';
import type { Progress } from '@/entities/practice/index.ts';
import type { WordStatuses } from '@/entities/vocabulary/index.ts';

const HAN = /\p{Script=Han}/u;

// Quiz box from which an item counts as remembered: its next review is a week or more away.
export const REMEMBERED_BOX = 3;

export type WordPractice = {
  written?: Grade; // lowest best grade over the word's characters, once all are written
  box?: number; // quiz box of the word itself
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

export function charStats(p: Progress, levelChars: readonly string[]) {
  const all = Object.values(p.chars);
  return {
    written: all.length,
    mastered: all.filter((c) => c.best === 3).length,
    levelWritten: levelChars.filter((c) => p.chars[c]).length,
    levelTotal: levelChars.length,
  };
}

const nextDay = (day: string) => {
  const [y, m, d] = day.split('-').map(Number);
  return dayKey(new Date(y!, m! - 1, d! + 1).getTime());
};

// The longest run of practised days over the kept history.
export function bestStreak(p: Progress) {
  const days = Object.keys(p.history ?? {}).sort();
  let best = 0;
  let run = 0;
  let prev: string | undefined;
  for (const day of days) {
    run = prev !== undefined && nextDay(prev) === day ? run + 1 : 1;
    best = Math.max(best, run);
    prev = day;
  }
  // History keeps a year only; the stored streak may be longer.
  return Math.max(best, p.daily?.streak ?? 0);
}

// Right answers out of all questions in the class practice rounds kept (repeated mistakes
// aside); undefined before any.
export function practiceAccuracy(p: Progress): number | undefined {
  const tries = Object.entries(p.classPracticeStats ?? {}).flatMap(([key, s]) =>
    isMistakesKey(key) ? [] : s.tries,
  );
  const total = tries.reduce((sum, t) => sum + t.total, 0);
  return total ? tries.reduce((sum, t) => sum + t.right, 0) / total : undefined;
}
