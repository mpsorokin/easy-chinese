// The stored shape of learning progress. Normalization is in progress.ts, changes in
// progressUpdates.ts, derived views in progressQueries.ts.
import type { Grade } from '@/entities/practice/model/grading.ts';
import type { AttemptHistory } from '@/entities/practice/model/charAttempts.ts';
import type { ExerciseId } from '@/entities/exercise/@x/practice.ts';
import type { SrsEntry } from '@/entities/practice/model/srs.ts';
import type { Daily } from '@/entities/practice/model/daily.ts';
import type { Mistakes } from '@/entities/practice/model/mistakes.ts';
import { isCount } from '@/shared/lib/index.ts';

// One finished exercise on a character, reported by an exercise mode.
export type AttemptResult = {
  char: string;
  mode: string; // exercise mode id, e.g. 'copybook'
  grade: Grade;
  mistakes: number;
  at: number; // Date.now()
};

// Finished exercises and their mistakes, in all and by device (see charAttempts.ts).
export type CharProgress = AttemptHistory & {
  best: Grade;
  lastAt: number; // time of the last attempt, 0 if unknown (migrated data)
};

// A quiz score: 0 to MAX_STARS stars.
export const MAX_STARS = 5;
export const isStars = (x: unknown): x is number =>
  isCount(x) && x <= MAX_STARS;

// Best result of each exercise of one lesson.
// `stars` (0 to 5) is the best quiz score; results saved before it existed have none.
export type ExerciseProgress = { best: Grade; at: number; stars?: number };
export type LessonProgress = Partial<Record<ExerciseId, ExerciseProgress>>;

// Right answers out of all questions of a finished round, and how long it took. Rounds
// finished (or begun) before the time was measured have no `seconds`.
export type RoundResult = { right: number; total: number; seconds?: number };
// One finished round of a class practice round key.
export type PracticeTry = RoundResult & {
  stars: number; // 0 to 5
  at: number;
};
// Finished rounds of one class practice round key, oldest first, for the printed results.
// Only the latest PRACTICE_TRIES are kept; rounds finished before it existed have none.
export type PracticeStats = { tries: PracticeTry[] };
export const PRACTICE_TRIES = 20;

// What was done on one day, for the statistics calendar. A day with an entry was practised,
// even when both counts are 0 (only a story read, for example).
export type DayActivity = {
  chars: number; // characters finished in the copybook
  answers: number; // quiz answers, right or wrong
};

// A year of whole weeks; older days are dropped on the next write.
export const HISTORY_DAYS = 371;

// v2 added `lessons`; v1 data is read as v2 with no lessons. The journey fields are optional
// additions to v2 (older app versions simply ignore them), present once used.
export type Progress = {
  version: 2;
  chars: Record<string, CharProgress>;
  lessons: Record<string, LessonProgress>; // by lessonKey
  lastClassPractice?: string; // last completed round, for continuing within its lesson
  classPractice?: Record<string, number>; // best score, 0 to 5, per class/direction/part
  classPracticeStats?: Record<string, PracticeStats>; // finished rounds, same keys and mistakesKey
  storyPractice?: Record<string, number>; // best score, 0 to 5, per story/direction/part
  journey?: Record<string, ExerciseProgress>; // by journeyKey
  srs?: Record<string, SrsEntry>; // by character or word
  daily?: Daily;
  mistakes?: Mistakes;
  history?: Record<string, DayActivity>; // by dayKey, the last HISTORY_DAYS days
};

export const emptyProgress = (): Progress => ({
  version: 2,
  chars: {},
  lessons: {},
});
