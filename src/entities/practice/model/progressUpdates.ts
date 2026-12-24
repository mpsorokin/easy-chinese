// Changes to learning progress: each takes progress and returns a new copy. Pure data,
// no React or storage (see useProgress.ts for the saved versions).
import { addAttempt } from '@/entities/practice/model/charAttempts.ts';
import {
  betterGrade,
  gradeToStars,
  type Grade,
} from '@/entities/practice/model/grading.ts';
import type { ExerciseId } from '@/entities/exercise/@x/practice.ts';
import { CLASS_MISTAKES } from '@/shared/config/index.ts';
import { DAY_MS, srsAnswer } from '@/entities/practice/model/srs.ts';
import { addDay, dayKey } from '@/entities/practice/model/daily.ts';
import {
  exerciseKey,
  HISTORY_DAYS,
  isSrsKey,
  latestTries,
  mistakesKey,
  type AttemptResult,
  type CharProgress,
  type CheckPool,
  type DayActivity,
  type PracticeKind,
  type PracticeTry,
  type Progress,
  type RoundResult,
} from '@/entities/practice/model/progress.ts';
import {
  resultRef,
  type RoundStore,
} from '@/entities/practice/model/progressKeys.ts';
import {
  roundsOf,
  STATS_FIELD,
  unloggedGrade,
  unloggedStars,
  withUnlogged,
} from '@/entities/practice/model/results.ts';

// The oldest day kept in the calendar and the copybook on the day of `at`.
const oldestDay = (at: number) => dayKey(at - (HISTORY_DAYS - 1) * DAY_MS);

// One more character in the copybook of its day. The best grades of the days dropped for
// their age stay in `unlogged`.
function logCopybook(p: Progress, r: AttemptResult): Progress {
  const { char, grade, mistakes, at } = r;
  const day = dayKey(at);
  const oldest = oldestDay(at);
  const days = Object.entries(p.copybook ?? {});
  const kept = Object.fromEntries(days.filter(([d]) => d >= oldest));
  const current = { ...p, copybook: kept };
  const dropped = days
    .filter(([d]) => d < oldest)
    .flatMap(([, chars]) => Object.keys(chars));
  const [times, best, before] = kept[day]?.[char] ?? [0, undefined, 0];
  return {
    ...withUnlogged(
      p,
      Object.fromEntries(
        [char, ...dropped].map((c) => [
          resultRef('char', c),
          unloggedGrade(current, c),
        ]),
      ),
    ),
    copybook: {
      ...kept,
      [day]: {
        ...kept[day],
        [char]: [times + 1, betterGrade(best, grade), before + mistakes, at],
      },
    },
  };
}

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
  return { ...logCopybook(p, r), chars: { ...p.chars, [r.char]: next } };
}

// One more finished round of an exercise. Call it before saving the best result: one that no
// round kept explains is remembered as `unlogged`.
function addTry(
  p: Progress,
  store: RoundStore,
  key: string,
  attempt: PracticeTry,
): Progress {
  const field = STATS_FIELD[store];
  return {
    ...withUnlogged(p, {
      [resultRef(store, key)]: unloggedStars(p, store, key),
    }),
    [field]: {
      ...p[field],
      [key]: { tries: latestTries([...roundsOf(p, store, key), attempt]) },
    },
  };
}

const roundTry = (
  stars: number,
  result: RoundResult,
  at: number,
): PracticeTry => ({ stars, ...result, at });

// Keeps the best grade and the best stars (0 to 5) of a lesson exercise, and the finished
// round (`result`).
export function recordLesson(
  p: Progress,
  key: string,
  ex: ExerciseId,
  grade: Grade,
  at: number,
  stars?: number,
  result?: RoundResult,
): Progress {
  const base = result
    ? addTry(
        p,
        'exercise',
        exerciseKey(key, ex),
        roundTry(stars ?? gradeToStars(grade), result, at),
      )
    : p;
  const lesson = p.lessons[key] ?? {};
  const prev = lesson[ex];
  const best = betterGrade(prev?.best, grade);
  const bestStars = Math.max(prev?.stars ?? -1, stars ?? -1);
  const next = bestStars >= 0 ? { best, at, stars: bestStars } : { best, at };
  return {
    ...base,
    lessons: { ...p.lessons, [key]: { ...lesson, [ex]: next } },
  };
}

// Keeps the best result of a journey step, and the finished round of a quiz (`result`).
export function recordJourney(
  p: Progress,
  key: string,
  grade: Grade,
  at: number,
  stars = gradeToStars(grade),
  result?: RoundResult,
): Progress {
  const best = betterGrade(p.journey?.[key]?.best, grade);
  return {
    ...(result ? addTry(p, 'exercise', key, roundTry(stars, result, at)) : p),
    journey: { ...p.journey, [key]: { best, at } },
  };
}

// A finished round of the journey's review, which keeps no score.
export const recordReview = (
  p: Progress,
  key: string,
  attempt: PracticeTry,
): Progress => addTry(p, 'exercise', key, attempt);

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
  const oldest = oldestDay(at);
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

// One finished queue of the mistakes of a class, boss, story, grammar unit, check or radical, by its scope
// ('class:3', see mistakes.ts). Only the attempt is kept: it is no exercise of the lesson, so
// it has no best score and does not move the journey.
export function recordMistakesTry(
  p: Progress,
  scope: string,
  attempt: PracticeTry,
): Progress {
  const [kind = '', owner = ''] = scope.split(':');
  return kind === 'class' ||
    kind === 'story' ||
    kind === 'grammar' ||
    kind === 'check'
    ? addTry(p, kind, mistakesKey(owner), attempt)
    : addTry(p, 'exercise', exerciseKey(scope, CLASS_MISTAKES), attempt);
}

// Starts a check. One already started, here or on another device, stays as it is.
export const recordCheckPool = (
  p: Progress,
  id: string,
  pool: CheckPool,
): Progress =>
  p.checkPools?.[id]
    ? p
    : { ...p, checkPools: { ...p.checkPools, [id]: pool } };

// Keeps the best score of a practice round (see practiceKey) and the finished round
// (`result`, at `at`).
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
  return {
    ...(result ? addTry(p, kind, key, roundTry(score, result, at)) : p),
    ...(kind === 'class' ? { lastClassPractice: key } : {}),
    [field]: { ...scores, [key]: Math.max(scores?.[key] ?? 0, score) },
  };
}
