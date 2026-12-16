import { useMemo } from 'react';
import { useStoredValue } from '@/shared/lib/index.ts';
import {
  PASS_GRADE,
  bestGrades,
} from '@/entities/practice/model/progressQueries.ts';
import {
  XP,
  recordAnswer,
  recordAttempt,
  recordPractice,
  recordJourney,
  recordLesson,
  reward,
} from '@/entities/practice/model/progressUpdates.ts';
import type {
  AttemptResult,
  RoundResult,
  PracticeKind,
} from '@/entities/practice/model/progress.ts';
import {
  markItemReviewed,
  recordMistake,
} from '@/entities/practice/model/mistakes.ts';
import type { Question } from '@/entities/exercise/@x/practice.ts';
import type { ExerciseId } from '@/entities/exercise/@x/practice.ts';
import type { Grade } from '@/entities/practice/model/grading.ts';
import {
  progressValue,
  updateProgress,
} from '@/entities/practice/model/progressStore.ts';

// Persistent learning progress: per-character stats, best grades for the UI, lesson
// exercise results, journey steps, review boxes and daily XP. Every caller sees the same
// data (see progressStore.ts). Only components that show progress read it: the save*
// functions below are plain functions, so a page that only saves results does not render
// again on every answer.
export function useProgress() {
  const progress = useStoredValue(progressValue);
  const best = useMemo(() => bestGrades(progress), [progress]);
  return { progress, best };
}

// A character finished in the copybook.
export function saveAttempt(r: AttemptResult) {
  updateProgress((p) =>
    reward(recordAttempt(p, r), r.at, { chars: 1, xp: XP.char }),
  );
}

// The grade and stars (0 to 5) of a lesson, course part or radical exercise.
export function saveExercise(
  key: string,
  ex: ExerciseId,
  grade: Grade,
  stars?: number,
) {
  updateProgress((p) => recordLesson(p, key, ex, grade, Date.now(), stars));
}

// Review answers can clear an existing mistake. Only regular class rounds supply a source for new mistakes.
export function saveQuizAnswer(
  question: Question,
  id: string,
  source: string | undefined,
  outcome: 'right' | 'wrong' | 'skipped',
  trackActivity: boolean | 'daily',
) {
  const now = Date.now();
  updateProgress((progress) => {
    const mistakes = recordMistake(
      progress.mistakes,
      question,
      id,
      source,
      outcome,
      now,
    );
    const next =
      mistakes === progress.mistakes ? progress : { ...progress, mistakes };
    if (
      !trackActivity ||
      outcome === 'skipped' ||
      (outcome === 'wrong' && progress.mistakes?.[id]) ||
      (question.reviewId && outcome === 'right' && next === progress)
    )
      return next;
    const right = outcome === 'right';
    return reward(
      // Class practice counts towards the daily goal without scheduling HSK reviews.
      trackActivity === true && question.item
        ? recordAnswer(next, question.item, right, now)
        : next,
      now,
      { answers: 1, xp: right ? XP.answer : 0 },
    );
  });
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

// One item of a mistakes pile worked through: all its pending entries close.
export function saveItemReviewed(scope: string, item: string) {
  const now = Date.now();
  updateProgress((progress) => {
    const mistakes = markItemReviewed(progress.mistakes, scope, item, now);
    return mistakes === progress.mistakes
      ? progress
      : { ...progress, mistakes };
  });
}

// The best score of a class or story practice round.
export function savePractice(
  kind: PracticeKind,
  key: string,
  score: number,
  result?: RoundResult,
) {
  const now = Date.now();
  updateProgress((p) => recordPractice(p, kind, key, score, result, now));
}
