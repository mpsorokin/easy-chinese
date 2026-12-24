import { useMemo } from 'react';
import { useStoredValue } from '@/shared/lib/index.ts';
import { bestGrades } from '@/entities/practice/model/progressQueries.ts';
import {
  logActivity,
  recordAnswer,
  recordAttempt,
  recordCheckPool,
  recordPractice,
  recordJourney,
  recordLesson,
  recordMistakesTry,
  recordReview,
} from '@/entities/practice/model/progressUpdates.ts';
import type {
  AttemptResult,
  CheckPool,
  RoundResult,
  PracticeKind,
} from '@/entities/practice/model/progress.ts';
import { removeActivities } from '@/entities/practice/model/activities.ts';
import { deviceId } from '@/entities/practice/model/deviceId.ts';
import { announceFinished } from '@/entities/practice/model/finished.ts';
import { quizStars, type Grade } from '@/entities/practice/model/grading.ts';
import {
  markItemReviewed,
  recordMistake,
} from '@/entities/practice/model/mistakes.ts';
import type { Question, ExerciseId } from '@/entities/exercise/@x/practice.ts';
import {
  progressValue,
  updateProgress,
} from '@/entities/practice/model/progressStore.ts';

// Persistent learning progress: per-character stats, best grades for the UI, lesson
// exercise results, journey steps, review boxes and the streak. Every caller sees the same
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
  const device = deviceId();
  updateProgress((p) =>
    logActivity(recordAttempt(p, r, device), r.at, { chars: 1 }),
  );
  announceFinished('item');
}

// The grade, stars (0 to 5) and round of a lesson, course part or radical exercise.
export function saveExercise(
  key: string,
  ex: ExerciseId,
  grade: Grade,
  stars?: number,
  result?: RoundResult,
) {
  const now = Date.now();
  updateProgress((p) => recordLesson(p, key, ex, grade, now, stars, result));
}

// What a question is kept under on the mistakes, if it goes there.
export const mistakeOf = (question: Question) =>
  ('mistake' in question && question.mistake) || question.item;

// A wrong or skipped answer puts the word on the mistakes of the round's `source`, if it has one.
export function saveQuizAnswer(
  question: Question,
  source: string | undefined,
  outcome: 'right' | 'wrong' | 'skipped',
  trackActivity: boolean | 'daily',
) {
  const now = Date.now();
  const { item } = question;
  const missed = mistakeOf(question);
  updateProgress((progress) => {
    const mistakes =
      source !== undefined && missed && outcome !== 'right'
        ? recordMistake(progress.mistakes, source, missed, now)
        : progress.mistakes;
    const next =
      mistakes === progress.mistakes ? progress : { ...progress, mistakes };
    if (!trackActivity || outcome === 'skipped') return next;
    return logActivity(
      // 'daily': class and story practice counts as the day's activity without
      // scheduling HSK reviews.
      trackActivity === true && item
        ? recordAnswer(next, item, outcome === 'right', now)
        : next,
      now,
      { answers: 1 },
    );
  });
}

// The missed questions of a round that tells them only at its end.
export function saveMistakes(source: string, questions: readonly Question[]) {
  const now = Date.now();
  updateProgress((progress) => {
    const mistakes = questions.reduce((list, question) => {
      const missed = mistakeOf(question);
      return missed ? recordMistake(list, source, missed, now) : list;
    }, progress.mistakes);
    return mistakes === progress.mistakes
      ? progress
      : { ...progress, mistakes };
  });
}

// A finished journey round.
export function saveStep(
  key: string,
  grade: Grade,
  stars?: number,
  result?: RoundResult,
) {
  const now = Date.now();
  updateProgress((p) =>
    logActivity(recordJourney(p, key, grade, now, stars, result), now),
  );
}

// A finished review round of the journey.
export function saveReview(key: string, stars: number, result: RoundResult) {
  const at = Date.now();
  updateProgress((p) => recordReview(p, key, { stars, ...result, at }));
}

// A lesson's dialogues read to the end.
export function saveStoryRead(key: string) {
  const now = Date.now();
  updateProgress((p) => logActivity(recordJourney(p, key, 3, now), now));
  announceFinished('round');
}

// One word of a mistakes list worked through.
export function saveItemReviewed(scope: string, item: string) {
  const now = Date.now();
  updateProgress((progress) => {
    const mistakes = markItemReviewed(progress.mistakes, scope, item, now);
    return mistakes === progress.mistakes
      ? progress
      : { ...progress, mistakes };
  });
  announceFinished('item');
}

// Starts a check of these words.
export function saveCheckPool(id: string, pool: CheckPool) {
  updateProgress((p) => recordCheckPool(p, id, pool));
  announceFinished('item');
}

// The best score of a class, story, grammar or check practice round.
export function savePractice(
  kind: PracticeKind,
  key: string,
  score: number,
  result?: RoundResult,
) {
  const now = Date.now();
  updateProgress((p) => recordPractice(p, kind, key, score, result, now));
}

// One queue of a list of mistakes worked through; `scope` as in mistakes.ts.
export function saveMistakesTry(scope: string, result: RoundResult) {
  const at = Date.now();
  const stars = quizStars(result.right, result.total);
  updateProgress((p) => recordMistakesTry(p, scope, { stars, ...result, at }));
}

// Takes activities out of the statistics and the results (see activities.ts). False when
// storage refused it.
export function deleteActivities(ids: readonly string[]): boolean {
  const saved = updateProgress((p) => removeActivities(p, ids, Date.now()));
  announceFinished('round'); // the account learns of it as soon as of a finished round
  return saved;
}
