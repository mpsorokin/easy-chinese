import { useMemo, useSyncExternalStore } from 'react';
import {
  PASS_GRADE,
  bestGrades,
} from '@/entities/practice/model/progressQueries.ts';
import {
  XP,
  recordAnswer,
  recordAttempt,
  recordClassPractice,
  recordJourney,
  recordLesson,
  reward,
} from '@/entities/practice/model/progressUpdates.ts';
import type { AttemptResult } from '@/entities/practice/model/progress.ts';
import type { ExerciseId } from '@/entities/practice/model/types.ts';
import type { Grade } from '@/entities/practice/model/grading.ts';
import {
  getProgress,
  subscribeProgress,
  updateProgress,
} from '@/entities/practice/model/progressStore.ts';

// Persistent learning progress: per-character stats, best grades for the UI, lesson
// exercise results, journey steps, review boxes and daily XP. Every caller sees the same
// data (see progressStore.ts). Only components that show progress read it: the save*
// functions below are plain functions, so a page that only saves results does not render
// again on every answer.
export function useProgress() {
  const progress = useSyncExternalStore(subscribeProgress, getProgress);
  const best = useMemo(() => bestGrades(progress), [progress]);
  return { progress, best };
}

// A character finished in the copybook.
export function saveAttempt(r: AttemptResult) {
  updateProgress((p) =>
    reward(recordAttempt(p, r), r.at, { chars: 1, xp: XP.char }),
  );
}

// The grade of a topic lesson's exercise.
export function saveExercise(key: string, ex: ExerciseId, grade: Grade) {
  updateProgress((p) => recordLesson(p, key, ex, grade, Date.now()));
}

// A quiz answer: review boxes for its character or word, and XP when right.
export function saveAnswer(item: string | undefined, right: boolean) {
  const now = Date.now();
  updateProgress((p) =>
    reward(item ? recordAnswer(p, item, right, now) : p, now, {
      answers: 1,
      xp: right ? XP.answer : 0,
    }),
  );
}

// A finished journey round; passing it earns the round bonus.
export function saveStep(key: string, grade: Grade) {
  const now = Date.now();
  updateProgress((p) =>
    reward(recordJourney(p, key, grade, now), now, {
      xp: grade >= PASS_GRADE ? XP.step : 0,
    }),
  );
}

// A lesson's dialogues read to the end (the bonus only the first time).
export function saveStoryRead(key: string) {
  const now = Date.now();
  updateProgress((p) =>
    reward(recordJourney(p, key, 3, now), now, {
      xp: p.journey?.[key] ? 0 : XP.story,
    }),
  );
}

// The best score of a class practice round.
export function saveClassPractice(key: string, score: number) {
  updateProgress((p) => recordClassPractice(p, key, score));
}
