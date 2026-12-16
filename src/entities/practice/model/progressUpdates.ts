// Changes to learning progress: each takes progress and returns a new copy. Pure data,
// no React or storage (see useProgress.ts for the saved versions).
import type { Grade } from '@/entities/practice/model/grading.ts';
import type { ExerciseId } from '@/entities/exercise/@x/practice.ts';
import { DAY_MS, srsAnswer } from '@/entities/practice/model/srs.ts';
import { addXp, dayKey } from '@/entities/practice/model/daily.ts';
import {
  HISTORY_DAYS,
  isSrsKey,
  latestTries,
} from '@/entities/practice/model/progress.ts';
import type {
  AttemptResult,
  CharProgress,
  DayActivity,
  PracticeKind,
  Progress,
  RoundResult,
} from '@/entities/practice/model/progress.ts';

export function recordAttempt(p: Progress, r: AttemptResult): Progress {
  const prev = p.chars[r.char];
  const next: CharProgress = {
    best: prev && prev.best > r.grade ? prev.best : r.grade,
    attempts: (prev?.attempts ?? 0) + 1,
    mistakes: (prev?.mistakes ?? 0) + r.mistakes,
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
  const best = prev && prev.best > grade ? prev.best : grade;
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
  const prev = p.journey?.[key];
  const best = prev && prev.best > grade ? prev.best : grade;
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

// Activity of the day of `at` in one pass: its history entry and, with XP, today's total,
// which also keeps the streak of days in a row. Nothing to add leaves `p` as it is.
export function reward(
  p: Progress,
  at: number,
  add: Partial<DayActivity>,
): Progress {
  if (!add.xp && !add.chars && !add.answers) return p;
  const next = logActivity(p, at, add);
  return add.xp ? { ...next, daily: addXp(p.daily, add.xp, at) } : next;
}

// XP for today.
export const gainXp = (p: Progress, xp: number, at: number): Progress =>
  reward(p, at, { xp: Math.max(0, xp) });

// Adds to the activity of the day of `at` and drops days older than HISTORY_DAYS.
export function logActivity(
  p: Progress,
  at: number,
  add: Partial<DayActivity>,
): Progress {
  const day = dayKey(at);
  const oldest = dayKey(at - (HISTORY_DAYS - 1) * DAY_MS);
  const prev = p.history?.[day] ?? { xp: 0, chars: 0, answers: 0 };
  const history = Object.fromEntries(
    Object.entries(p.history ?? {}).filter(([d]) => d >= oldest),
  );
  history[day] = {
    xp: prev.xp + (add.xp ?? 0),
    chars: prev.chars + (add.chars ?? 0),
    answers: prev.answers + (add.answers ?? 0),
  };
  return { ...p, history };
}

// XP rewards.
export const XP = {
  answer: 1, // each right quiz answer
  char: 3, // a character finished in the copybook
  story: 5, // a lesson's dialogues read to the end
  step: 5, // a journey round passed (two stars or more)
} as const;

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
  const tries = p.classPracticeStats?.[key]?.tries ?? [];
  return {
    ...next,
    classPracticeStats: {
      ...p.classPracticeStats,
      [key]: {
        tries: latestTries([...tries, { stars: score, ...result, at }]),
      },
    },
  };
}
