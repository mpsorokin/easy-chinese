// Two devices' progress as one, for importing a backup and for syncing. The better or the later of two
// entries stays, and only what can be told apart (character attempts by device, practice tries
// by time) is put together, so importing the same file again changes nothing. An activity
// removed on either device is taken out of both.
import {
  applyRemoved,
  keepUnlogged,
} from '@/entities/practice/model/activities.ts';
import { mergeAttempts } from '@/entities/practice/model/charAttempts.ts';
import { mergeDaily } from '@/entities/practice/model/daily.ts';
import { betterGrade } from '@/entities/practice/model/grading.ts';
import { mergeMistakes } from '@/entities/practice/model/mistakes.ts';
import {
  mergePracticeStats,
  normalizeProgress,
  type CharProgress,
  type CopybookEntry,
  type DayActivity,
  type ExerciseProgress,
  type Progress,
} from '@/entities/practice/model/progress.ts';
import { mergeSrs } from '@/entities/practice/model/srs.ts';
import { mergeRecords } from '@/shared/lib/index.ts';

const mergeChar = (a: CharProgress, b: CharProgress): CharProgress => ({
  best: betterGrade(a.best, b.best),
  ...mergeAttempts(a, b),
  lastAt: Math.max(a.lastAt, b.lastAt),
});

function mergeExercise(
  a: ExerciseProgress,
  b: ExerciseProgress,
): ExerciseProgress {
  const stars = Math.max(a.stars ?? -1, b.stars ?? -1);
  return {
    best: betterGrade(a.best, b.best),
    at: Math.max(a.at, b.at),
    ...(stars >= 0 && { stars }),
  };
}

const mergeDay = (a: DayActivity, b: DayActivity): DayActivity => ({
  chars: Math.max(a.chars, b.chars),
  answers: Math.max(a.answers, b.answers),
});

// The same character on the same day: the fuller entry, as both may hold the same writing.
const mergeCopybook = (a: CopybookEntry, b: CopybookEntry): CopybookEntry => [
  Math.max(a[0], b[0]),
  betterGrade(a[1], b[1]),
  Math.max(a[2], b[2]),
  Math.max(a[3], b[3]),
];

export function mergeProgress(here: Progress, other: Progress): Progress {
  const removed = mergeRecords(here.removed, other.removed, Math.max);
  const current = keepUnlogged(here, removed);
  const incoming = keepUnlogged(other, removed);
  const history = mergeRecords(current.history, incoming.history, mergeDay);
  const merged = {
    version: 2,
    chars: mergeRecords(current.chars, incoming.chars, mergeChar),
    lessons: mergeRecords(current.lessons, incoming.lessons, (a, b) =>
      mergeRecords(a, b, mergeExercise),
    ),
    lastClassPractice: current.lastClassPractice ?? incoming.lastClassPractice,
    classPractice: mergeRecords(
      current.classPractice,
      incoming.classPractice,
      Math.max,
    ),
    classPracticeStats: mergePracticeStats(
      current.classPracticeStats,
      incoming.classPracticeStats,
    ),
    storyPractice: mergeRecords(
      current.storyPractice,
      incoming.storyPractice,
      Math.max,
    ),
    storyPracticeStats: mergePracticeStats(
      current.storyPracticeStats,
      incoming.storyPracticeStats,
    ),
    grammarPractice: mergeRecords(
      current.grammarPractice,
      incoming.grammarPractice,
      Math.max,
    ),
    grammarPracticeStats: mergePracticeStats(
      current.grammarPracticeStats,
      incoming.grammarPracticeStats,
    ),
    // The same pool on both: started where it was started first.
    checkPools: mergeRecords(current.checkPools, incoming.checkPools, (a, b) =>
      b.at < a.at ? b : a,
    ),
    checkPractice: mergeRecords(
      current.checkPractice,
      incoming.checkPractice,
      Math.max,
    ),
    checkPracticeStats: mergePracticeStats(
      current.checkPracticeStats,
      incoming.checkPracticeStats,
    ),
    exerciseStats: mergePracticeStats(
      current.exerciseStats,
      incoming.exerciseStats,
    ),
    copybook: mergeRecords(current.copybook, incoming.copybook, (a, b) =>
      mergeRecords(a, b, mergeCopybook),
    ),
    journey: mergeRecords(current.journey, incoming.journey, mergeExercise),
    srs: mergeRecords(current.srs, incoming.srs, mergeSrs),
    daily:
      current.daily && incoming.daily
        ? mergeDaily(current.daily, incoming.daily, history)
        : (current.daily ?? incoming.daily),
    mistakes: mergeMistakes(current.mistakes, incoming.mistakes ?? {}),
    history,
    removed,
    unlogged: mergeRecords(current.unlogged, incoming.unlogged, Math.max),
  };
  // Leaves out the optional maps that are empty.
  return applyRemoved(normalizeProgress(merged) ?? current);
}
