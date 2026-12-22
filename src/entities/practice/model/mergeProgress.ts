// Two devices' progress as one, for importing a backup and for syncing. The better or the later of two
// entries stays, and only what has its own time (character attempts, practice tries) is put
// together, so importing the same file again changes nothing.
import { mergeAttempts } from '@/entities/practice/model/charAttempts.ts';
import { mergeDaily } from '@/entities/practice/model/daily.ts';
import type { Grade } from '@/entities/practice/model/grading.ts';
import { mergeMistakes } from '@/entities/practice/model/mistakes.ts';
import {
  mergePracticeStats,
  normalizeProgress,
} from '@/entities/practice/model/progress.ts';
import type {
  CharProgress,
  DayActivity,
  ExerciseProgress,
  Progress,
} from '@/entities/practice/model/progress.ts';
import { mergeSrs } from '@/entities/practice/model/srs.ts';
import { mergeRecords } from '@/shared/lib/index.ts';

const better = (a: Grade, b: Grade): Grade => (a >= b ? a : b);

const mergeChar = (a: CharProgress, b: CharProgress): CharProgress => ({
  best: better(a.best, b.best),
  ...mergeAttempts(a, b),
  lastAt: Math.max(a.lastAt, b.lastAt),
});

function mergeExercise(
  a: ExerciseProgress,
  b: ExerciseProgress,
): ExerciseProgress {
  const stars = Math.max(a.stars ?? -1, b.stars ?? -1);
  return {
    best: better(a.best, b.best),
    at: Math.max(a.at, b.at),
    ...(stars >= 0 && { stars }),
  };
}

const mergeDay = (a: DayActivity, b: DayActivity): DayActivity => ({
  chars: Math.max(a.chars, b.chars),
  answers: Math.max(a.answers, b.answers),
});

export function mergeProgress(current: Progress, incoming: Progress): Progress {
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
      incoming.classPracticeStats ?? {},
    ),
    storyPractice: mergeRecords(
      current.storyPractice,
      incoming.storyPractice,
      Math.max,
    ),
    journey: mergeRecords(current.journey, incoming.journey, mergeExercise),
    srs: mergeRecords(current.srs, incoming.srs, mergeSrs),
    daily:
      current.daily && incoming.daily
        ? mergeDaily(current.daily, incoming.daily, history)
        : (current.daily ?? incoming.daily),
    mistakes: mergeMistakes(current.mistakes, incoming.mistakes ?? {}),
    history,
  };
  // Leaves out the optional maps that are empty.
  return normalizeProgress(merged) ?? current;
}
