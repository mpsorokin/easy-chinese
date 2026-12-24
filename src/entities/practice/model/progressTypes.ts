// The stored shape of learning progress. Normalization is in progress.ts, changes in
// progressUpdates.ts, derived views in progressQueries.ts.
import type { Grade } from '@/entities/practice/model/grading.ts';
import type { AttemptHistory } from '@/entities/practice/model/charAttempts.ts';
import type { ExerciseId } from '@/entities/exercise/@x/practice.ts';
import type { SrsEntry } from '@/entities/practice/model/srs.ts';
import type { Daily } from '@/entities/practice/model/daily.ts';
import type { Mistakes } from '@/entities/practice/model/mistakes.ts';
import type { CheckStage } from '@/shared/config/index.ts';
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
// One finished round of an exercise.
export type PracticeTry = RoundResult & {
  stars: number; // 0 to 5
  at: number;
};
// Finished rounds of one exercise, oldest first, for the statistics and the printed results.
// Only the latest PRACTICE_TRIES are kept; rounds finished before it existed have none.
export type PracticeStats = { tries: PracticeTry[] };
export const PRACTICE_TRIES = 100;

// A character written in the copybook on one day: how many times, its best grade, all
// mistakes and when it was last finished. A tuple, as a year of them is stored.
export type CopybookEntry = [
  times: number,
  best: Grade,
  mistakes: number,
  at: number,
];
export type CopybookDay = Record<string, CopybookEntry>; // by character

// What was done on one day, for the statistics calendar. A day with an entry was practised,
// even when both counts are 0 (only a story read, for example).
export type DayActivity = {
  chars: number; // characters finished in the copybook
  answers: number; // quiz answers, right or wrong
};

// Words checked together. Kept from the moment the check is started and never changed after;
// how far it has got is read from its rounds and mistakes.
export type CheckPool = {
  stage: CheckStage; // the status its words earn
  words: string[];
  at: number; // when it was started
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
  storyPracticeStats?: Record<string, PracticeStats>; // finished rounds, same keys and mistakesKey
  grammarPractice?: Record<string, number>; // best score, 0 to 5, per unit/session/part
  grammarPracticeStats?: Record<string, PracticeStats>; // finished rounds, same keys and mistakesKey
  checkPools?: Record<string, CheckPool>; // started checks, by pool id
  checkPractice?: Record<string, number>; // best score, 0 to 5, per pool/direction
  checkPracticeStats?: Record<string, PracticeStats>; // finished rounds, same keys and mistakesKey
  // Finished rounds of lessons, radicals and the HSK journey, by exerciseKey.
  exerciseStats?: Record<string, PracticeStats>;
  copybook?: Record<string, CopybookDay>; // by dayKey, the last HISTORY_DAYS days
  journey?: Record<string, ExerciseProgress>; // by journeyKey
  srs?: Record<string, SrsEntry>; // by character or word
  daily?: Daily;
  mistakes?: Mistakes;
  history?: Record<string, DayActivity>; // by dayKey, the last HISTORY_DAYS days
  // Activities taken out of the statistics, by activity id, and when. They stay here, so that
  // a device or a backup that still has one does not bring it back (see activities.ts).
  removed?: Record<string, number>;
  // The best stars (a character's best grade) made before finished rounds were kept, by
  // resultRef: what is left of a result once its rounds are removed.
  unlogged?: Record<string, number>;
};

export const emptyProgress = (): Progress => ({
  version: 2,
  chars: {},
  lessons: {},
});
