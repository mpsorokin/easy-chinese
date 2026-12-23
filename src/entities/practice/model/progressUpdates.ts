// Changes to learning progress: each takes progress and returns a new copy. Pure data,
// no React or storage (see useProgress.ts for the saved versions).
import { addAttempt } from '@/entities/practice/model/charAttempts.ts';
import { betterGrade } from '@/entities/practice/model/grading.ts';
import type { Grade } from '@/entities/practice/model/grading.ts';
import type { ExerciseId } from '@/entities/exercise/@x/practice.ts';
import { DAY_MS, srsAnswer } from '@/entities/practice/model/srs.ts';
import { addDay, dayKey } from '@/entities/practice/model/daily.ts';
import {
  HISTORY_DAYS,
  isSrsKey,
  latestTries,
  mistakesKey,
} from '@/entities/practice/model/progress.ts';
import type {
  AttemptResult,
  CharProgress,
  DayActivity,
  PracticeKind,
  PracticeTry,
  Progress,
  RoundResult,
} from '@/entities/practice/model/progress.ts';

// `device`: the one the character was written on (deviceId.ts).
export function recordAttempt(
  p: Progress,
  r: AttemptResult,
  device: string,
): Progress {
  const prev = p.chars[r.char];
  const next: CharProgress = {
    best: betterGrade(prev?.best, r.grade),
    ...addAttempt(prev, device, r.mistakes),
    lastAt: r.at,
  };
  return { ...p, chars: { ...p.chars, [r.char]: next } };
}

// Keeps the best grade and the best stars (0 to 5) of a lesson exercise.
export function recordLesson(
  p: Progress,
  key: string,
  ex: ExerciseId,
  grade: Grade,
  at: number,
  stars?: number,
): Progress {
  const lesson = p.lessons[key] ?? {};
  const prev = lesson[ex];
  const best = betterGrade(prev?.best, grade);
  const bestStars = Math.max(prev?.stars ?? -1, stars ?? -1);
  const next = bestStars >= 0 ? { best, at, stars: bestStars } : { best, at };
  return {
    ...p,
    lessons: { ...p.lessons, [key]: { ...lesson, [ex]: next } },
  };
}

// Keeps the best result of a journey step.
export function recordJourney(
  p: Progress,
  key: string,
  grade: Grade,
  at: number,
): Progress {
  const best = betterGrade(p.journey?.[key]?.best, grade);
  return { ...p, journey: { ...p.journey, [key]: { best, at } } };
}

// One quiz answer about a character or word: moves it in the review boxes.
export function recordAnswer(
  p: Progress,
  item: string,
  right: boolean,
  at: number,
): Progress {
  if (!isSrsKey(item)) return p;
  return {
    ...p,
    srs: { ...p.srs, [item]: srsAnswer(p.srs?.[item], right, at) },
  };
}

// Counts the day of `at` as practised: keeps the streak, adds to the day's history entry and
// drops days older than HISTORY_DAYS. A finished step or story adds no characters or answers
// of its own, but its day still gets an entry.
export function logActivity(
  p: Progress,
  at: number,
  add: Partial<DayActivity> = {},
): Progress {
  const day = dayKey(at);
  const oldest = dayKey(at - (HISTORY_DAYS - 1) * DAY_MS);
  const prev = p.history?.[day] ?? { chars: 0, answers: 0 };
  const history = Object.fromEntries(
    Object.entries(p.history ?? {}).filter(([d]) => d >= oldest),
  );
  history[day] = {
    chars: prev.chars + (add.chars ?? 0),
    answers: prev.answers + (add.answers ?? 0),
  };
  return { ...p, daily: addDay(p.daily, at), history };
}

const addTry = (p: Progress, key: string, attempt: PracticeTry): Progress => ({
  ...p,
  classPracticeStats: {
    ...p.classPracticeStats,
    [key]: {
      tries: latestTries([
        ...(p.classPracticeStats?.[key]?.tries ?? []),
        attempt,
      ]),
    },
  },
});

// One finished queue of the mistakes of a class or boss. Only the attempt is kept: it is no
// exercise of the lesson, so it has no best score and does not move the journey.
export const recordMistakesTry = (
  p: Progress,
  owner: number | string,
  attempt: PracticeTry,
): Progress => addTry(p, mistakesKey(owner), attempt);

// Keeps the best score of a practice round (see practiceKey).
// Class rounds also keep each finished attempt (`result`, at `at`).
export function recordPractice(
  p: Progress,
  kind: PracticeKind,
  key: string,
  score: number,
  result?: RoundResult,
  at = Date.now(),
): Progress {
  const field = `${kind}Practice` as const;
  const scores = p[field];
  const next: Progress = {
    ...p,
    ...(kind === 'class' ? { lastClassPractice: key } : {}),
    [field]: { ...scores, [key]: Math.max(scores?.[key] ?? 0, score) },
  };
  if (kind !== 'class' || !result) return next;
  return addTry(next, key, { stars: score, ...result, at });
}
