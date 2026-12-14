// The stored shape of learning progress: its types, keys and normalization of stored data.
// Pure data, no React or storage. Changes are in progressUpdates.ts, derived views in
// progressQueries.ts.
import { isGrade } from '@/entities/practice/model/grading.ts';
import type { BestGrades, Grade } from '@/entities/practice/model/grading.ts';
import { isExercise } from '@/entities/practice/model/types.ts';
import type { ExerciseId } from '@/entities/practice/model/types.ts';
import { isSrsEntry } from '@/entities/practice/model/srs.ts';
import type { SrsEntry } from '@/entities/practice/model/srs.ts';
import { isDaily } from '@/entities/practice/model/daily.ts';
import type { Daily } from '@/entities/practice/model/daily.ts';

import { isCount, isRecord } from '@/shared/lib/index.ts';
import { normalizeMistakes } from '@/entities/practice/model/mistakes.ts';
import type { Mistakes } from '@/entities/practice/model/mistakes.ts';

// One finished exercise on a character, reported by an exercise mode.
export type AttemptResult = {
  char: string;
  mode: string; // exercise mode id, e.g. 'copybook'
  grade: Grade;
  mistakes: number;
  at: number; // Date.now()
};

export type CharProgress = {
  best: Grade;
  attempts: number; // finished exercises
  mistakes: number; // total over all attempts
  lastAt: number; // time of the last attempt, 0 if unknown (migrated data)
};

// Best result of each exercise of one lesson.
// `stars` (0 to 5) is the best quiz score; results saved before it existed have none.
export type ExerciseProgress = { best: Grade; at: number; stars?: number };
export type LessonProgress = Partial<Record<ExerciseId, ExerciseProgress>>;

// Right answers out of all questions of a finished round.
export type RoundResult = { right: number; total: number };
// One finished round of a class practice round key.
export type PracticeTry = RoundResult & {
  stars: number; // 0 to 5
  at: number;
};
// Finished rounds of one class practice round key, oldest first, for the printed results.
// Only the latest PRACTICE_TRIES are kept; rounds finished before it existed have none.
export type PracticeStats = { tries: PracticeTry[] };
export const PRACTICE_TRIES = 20;

// v2 added `lessons`; v1 data is read as v2 with no lessons. The journey fields are optional
// additions to v2 (older app versions simply ignore them), present once used.
export type Progress = {
  version: 2;
  chars: Record<string, CharProgress>;
  lessons: Record<string, LessonProgress>; // by lessonKey
  lastClassPractice?: string; // last completed round, for continuing within its lesson
  classPractice?: Record<string, number>; // best score, 0 to 5, per class/direction/part
  classPracticeStats?: Record<string, PracticeStats>; // finished rounds, same keys
  storyPractice?: Record<string, number>; // best score, 0 to 5, per story/direction/part
  journey?: Record<string, ExerciseProgress>; // by journeyKey
  srs?: Record<string, SrsEntry>; // by character or word
  daily?: Daily;
  mistakes?: Mistakes;
  history?: Record<string, DayActivity>; // by dayKey, the last HISTORY_DAYS days
};

// What was done on one day, for the statistics calendar.
export type DayActivity = {
  xp: number;
  chars: number; // characters finished in the copybook
  answers: number; // quiz answers, right or wrong
};

// A year of whole weeks; older days are dropped on the next write.
export const HISTORY_DAYS = 371;
const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;

export const emptyProgress = (): Progress => ({
  version: 2,
  chars: {},
  lessons: {},
});

// Storage key of a lesson: level id and lesson id, "1:3".
export const lessonKey = (level: string, lesson: number) =>
  `${level}:${lesson}`;
// Lessons of the Lessons tab, kept apart from the themed topics with the same number.
export const courseLessonKey = (level: string, lesson: number, part: number) =>
  `${level}:c${lesson}p${part}`;
// Radicals keep theirs as "radical:yan".
const LESSON_KEY = /^([0-9-]+:(\d+|c\d+(p\d+)?)|radical:[a-z]+)$/;

// Journey steps with a stored result: a lesson's dialogues, a part's practice round and the
// lesson's checkpoint, "1:c3:story", "1:c3p2:practice", "1:c3:checkpoint".
type JourneyStep = 'story' | 'practice' | 'checkpoint';
export const journeyKey = (
  level: string,
  lesson: number,
  step: JourneyStep,
  part?: number,
) => `${level}:c${lesson}${part ? `p${part}` : ''}:${step}`;
const JOURNEY_KEY = /^[0-9-]+:c\d+(p\d+)?:(story|practice|checkpoint)$/;
// Spaced repetition keys: one character or a word of up to 8.
const SRS_KEY = /^\p{Script=Han}{1,8}$/u;
export const isSrsKey = (item: string) => SRS_KEY.test(item);

const SINGLE_CHAR = /^.$/u;

// The valid entries of a stored map: keys that pass `keyOk`, values that normalize.
// Undefined when raw is not an object or nothing in it is valid.
// fromEntries defines own properties, so no key can touch the prototype.
function normalizeMap<T>(
  raw: unknown,
  keyOk: (key: string) => boolean,
  normalizeValue: (value: unknown) => T | undefined,
): Record<string, T> | undefined {
  if (!isRecord(raw)) return undefined;
  const entries: [string, T][] = [];
  for (const [k, v] of Object.entries(raw)) {
    if (!keyOk(k)) continue;
    const value = normalizeValue(v);
    if (value !== undefined) entries.push([k, value]);
  }
  return entries.length ? Object.fromEntries(entries) : undefined;
}

const keyMatches = (re: RegExp) => (key: string) => re.test(key);

function normalizeCharProgress(raw: unknown): CharProgress | undefined {
  if (!isRecord(raw)) return undefined;
  if (!isGrade(raw.best) || !isCount(raw.attempts) || !isCount(raw.mistakes))
    return undefined;
  const lastAt =
    typeof raw.lastAt === 'number' && raw.lastAt >= 0 ? raw.lastAt : 0;
  return {
    best: raw.best,
    attempts: raw.attempts,
    mistakes: raw.mistakes,
    lastAt,
  };
}

function normalizeExerciseProgress(raw: unknown): ExerciseProgress | undefined {
  if (!isRecord(raw) || !isGrade(raw.best)) return undefined;
  const at = typeof raw.at === 'number' && raw.at >= 0 ? raw.at : 0;
  const stars =
    isCount(raw.stars) && raw.stars <= 5 ? { stars: raw.stars } : {};
  return { best: raw.best, at, ...stars };
}

const normalizeLessonProgress = (raw: unknown): LessonProgress | undefined =>
  normalizeMap(raw, isExercise, normalizeExerciseProgress);

const normalizeLessons = (raw: unknown): Record<string, LessonProgress> =>
  normalizeMap(raw, keyMatches(LESSON_KEY), normalizeLessonProgress) ?? {};

const normalizeJourney = (raw: unknown) =>
  normalizeMap(raw, keyMatches(JOURNEY_KEY), normalizeExerciseProgress);

const normalizeHistory = (raw: unknown) =>
  normalizeMap(raw, keyMatches(DAY_KEY), (v): DayActivity | undefined => {
    if (!isRecord(v)) return undefined;
    const count = (x: unknown) => (isCount(x) ? x : 0);
    return {
      xp: count(v.xp),
      chars: count(v.chars),
      answers: count(v.answers),
    };
  });

export const CLASS_PRACTICE_KEY =
  /^\d+:(zh-en|en-zh|listen-en|pronunciation|write):\d+$/;

function normalizePracticeTry(raw: unknown): PracticeTry | undefined {
  if (!isRecord(raw)) return undefined;
  const { stars, right, total, at } = raw;
  if (
    !isCount(stars) ||
    stars > 5 ||
    !isCount(right) ||
    !isCount(total) ||
    right > total ||
    !isCount(at)
  )
    return undefined;
  return { stars, right, total, at };
}

// The latest PRACTICE_TRIES tries, oldest first.
export const latestTries = (tries: PracticeTry[]): PracticeTry[] =>
  [...tries].sort((a, b) => a.at - b.at).slice(-PRACTICE_TRIES);

// Valid tries in time order, the latest PRACTICE_TRIES of them; undefined when none.
function normalizePracticeStats(raw: unknown): PracticeStats | undefined {
  if (!isRecord(raw) || !Array.isArray(raw.tries)) return undefined;
  const tries = latestTries(
    raw.tries
      .map(normalizePracticeTry)
      .filter((entry): entry is PracticeTry => entry !== undefined),
  );
  return tries.length ? { tries } : undefined;
}

// The tries of every class practice round key; undefined when none.
export const normalizeClassPracticeStats = (raw: unknown) =>
  normalizeMap(raw, keyMatches(CLASS_PRACTICE_KEY), normalizePracticeStats);

// The tries of both devices, each once (the same finish time means the same try).
export function mergePracticeStats(
  current: Record<string, PracticeStats> | undefined,
  incoming: Record<string, PracticeStats>,
): Record<string, PracticeStats> {
  const merged = { ...current };
  for (const [key, { tries }] of Object.entries(incoming)) {
    const saved = merged[key]?.tries ?? [];
    const known = new Set(saved.map((entry) => entry.at));
    merged[key] = {
      tries: latestTries([
        ...saved,
        ...tries.filter((entry) => !known.has(entry.at)),
      ]),
    };
  }
  return merged;
}

const normalizeSrs = (raw: unknown) =>
  normalizeMap(raw, keyMatches(SRS_KEY), (v): SrsEntry | undefined =>
    isSrsEntry(v) ? { box: v.box, due: v.due } : undefined,
  );

// Stored progress → valid Progress. Invalid entries are dropped; v1 data gets empty lessons.
// Returns undefined when raw is not a v1/v2 progress object at all (missing or foreign data),
// so the caller can fall back to migrating older formats.
export function normalizeProgress(raw: unknown): Progress | undefined {
  if (
    !isRecord(raw) ||
    (raw.version !== 1 && raw.version !== 2) ||
    !isRecord(raw.chars)
  )
    return undefined;
  // Keys are characters; anything longer ('__proto__', junk) is dropped.
  const chars =
    normalizeMap(raw.chars, keyMatches(SINGLE_CHAR), normalizeCharProgress) ??
    {};
  const stars = (value: unknown) =>
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 5
      ? value
      : undefined;
  const classPractice = normalizeMap(
    raw.classPractice,
    keyMatches(CLASS_PRACTICE_KEY),
    stars,
  );
  const classPracticeStats = normalizeClassPracticeStats(
    raw.classPracticeStats,
  );
  const storyPractice = normalizeMap(
    raw.storyPractice,
    keyMatches(/^[a-z\d-]+:(zh-en|en-zh|listen-en|pronunciation):\d+$/),
    stars,
  );
  const mistakes = normalizeMistakes(raw.mistakes);
  const journey = normalizeJourney(raw.journey);
  const srs = normalizeSrs(raw.srs);
  const history = normalizeHistory(raw.history);
  return {
    version: 2,
    chars,
    lessons: raw.version === 2 ? normalizeLessons(raw.lessons) : {},
    ...(classPractice ? { classPractice } : {}),
    ...(typeof raw.lastClassPractice === 'string' &&
    classPractice &&
    Object.hasOwn(classPractice, raw.lastClassPractice)
      ? { lastClassPractice: raw.lastClassPractice }
      : {}),
    ...(classPracticeStats ? { classPracticeStats } : {}),
    ...(storyPractice ? { storyPractice } : {}),
    ...(journey ? { journey } : {}),
    ...(Object.keys(mistakes).length ? { mistakes } : {}),
    ...(srs ? { srs } : {}),
    ...(isDaily(raw.daily) ? { daily: raw.daily } : {}),
    ...(history ? { history } : {}),
  };
}

// Builds progress from the pre-v1 format, where only the best grade per character was kept.
export function migrateBestGrades(best: BestGrades): Progress {
  const chars: Record<string, CharProgress> = {};
  for (const [c, grade] of Object.entries(best))
    chars[c] = { best: grade, attempts: 1, mistakes: 0, lastAt: 0 };
  return { version: 2, chars, lessons: {} };
}

// Word practice rounds belong to a class lesson or to a story; each keeps its best scores
// in its own map (classPractice / storyPractice), keyed by practiceKey.
export type PracticeKind = 'class' | 'story';

export const practiceKey = (
  owner: number | string,
  direction: string,
  part: number,
) => `${owner}:${direction}:${part}`;
