// Views derived from learning progress: best grades, lesson results and statuses.
// Pure data, no React or storage.
import { gradeToStars, quizStars } from '@/entities/practice/model/grading.ts';
import type { BestGrades, Grade } from '@/entities/practice/model/grading.ts';
import { EXERCISES } from '@/entities/practice/model/types.ts';
import type { ExerciseId } from '@/entities/practice/model/types.ts';
import type {
  CharProgress,
  ExerciseProgress,
  LessonProgress,
  Progress,
} from '@/entities/practice/model/progress.ts';

export function bestGrades(p: Progress): BestGrades {
  return Object.fromEntries(
    Object.entries(p.chars).map(([c, v]) => [c, v.best]),
  );
}

// A lesson counts as done when every exercise has at least two stars.
export const PASS_GRADE: Grade = 2;

// The writing exercise is not stored per lesson: it is derived from the copybook results of
// the lesson's characters, once every one of them has been written.
export function writeResult(
  p: Progress,
  chars: readonly string[],
): ExerciseProgress | undefined {
  const results = chars.map((c) => p.chars[c]);
  if (!results.length || results.some((r) => !r)) return undefined;
  const done = results as CharProgress[];
  const avg = done.reduce((a, r) => a + r.best, 0) / done.length;
  return {
    best: avg >= 2.8 ? 3 : avg >= 2 ? 2 : 1,
    at: Math.max(...done.map((r) => r.lastAt)),
  };
}

// Results of all exercises of a lesson.
export function lessonResults(
  p: Progress,
  key: string,
  chars: readonly string[],
): LessonProgress {
  const write = writeResult(p, chars);
  return { ...p.lessons[key], ...(write ? { write } : {}) };
}

// The exercise cards of a lesson or radical: results, how many passed, characters written.
export function exerciseSummary(
  p: Progress,
  key: string,
  chars: readonly string[],
  exercises: readonly ExerciseId[],
) {
  const results = lessonResults(p, key, chars);
  return {
    results,
    passed: exercises.filter((ex) => (results[ex]?.best ?? 0) >= PASS_GRADE)
      .length,
    total: exercises.length,
    written: chars.filter((c) => p.chars[c]).length,
  };
}

type LessonStatus = {
  done: number; // exercises passed
  total: number;
  complete: boolean;
  started: boolean;
  lastAt: number;
};

// Exercises a lesson's status counts. Writing and picking whole words are extra practice, so adding it
// did not take "complete" away from lessons finished before it existed; lessons do not offer
// the Radicals-only exercises (listening, meaning → character, audio → meaning).
const COUNTED = EXERCISES.filter(
  (ex) =>
    ex !== 'wordWrite' &&
    ex !== 'pick' &&
    ex !== 'listen' &&
    ex !== 'toChar' &&
    ex !== 'listenMeaning',
);

export function lessonStatus(
  p: Progress,
  key: string,
  chars: readonly string[],
): LessonStatus {
  const lesson = lessonResults(p, key, chars);
  const results = COUNTED.flatMap((ex) => lesson[ex] ?? []);
  const done = results.filter((r) => r.best >= PASS_GRADE).length;
  return {
    done,
    total: COUNTED.length,
    complete: done === COUNTED.length,
    started: results.length > 0,
    lastAt: Math.max(0, ...results.map((r) => r.at)),
  };
}

// Class and story rounds score like every other quiz.
export const classPracticeStars = quizStars;

// The stars an exercise card shows: the best quiz score, or the one its grade stands for.
export const exerciseStars = (r?: ExerciseProgress) =>
  r ? (r.stars ?? gradeToStars(r.best)) : 0;
