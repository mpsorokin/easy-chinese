// Learning progress per character and per lesson exercise: pure data operations,
// no React or storage.
import { isGrade } from '@/entities/exercise/@x/progress.ts';
import type { BestGrades, Grade } from '@/entities/exercise/@x/progress.ts';
import { EXERCISES, isExercise } from '@/entities/exercise/@x/progress.ts';
import type { ExerciseId } from '@/entities/exercise/@x/progress.ts';
import {
  DAY_MS,
  isSrsEntry,
  srsAnswer,
} from '@/entities/progress/model/srs.ts';
import type { SrsEntry } from '@/entities/progress/model/srs.ts';
import { addXp, dayKey, isDaily } from '@/entities/progress/model/daily.ts';
import type { Daily } from '@/entities/progress/model/daily.ts';

// One finished exercise on a character, reported by an exercise mode.
export type AttemptResult = {
  char: string;
  mode: string; // exercise mode id, e.g. 'copybook'
  grade: Grade;
  mistakes: number;
  at: number; // Date.now()
};

type CharProgress = {
  best: Grade;
  attempts: number; // finished exercises
  mistakes: number; // total over all attempts
  lastAt: number; // time of the last attempt, 0 if unknown (migrated data)
};

// Best result of each exercise of one lesson.
type ExerciseProgress = { best: Grade; at: number };
export type LessonProgress = Partial<Record<ExerciseId, ExerciseProgress>>;

// v2 added `lessons`; v1 data is read as v2 with no lessons. The journey fields are optional
// additions to v2 (older app versions simply ignore them), present once used.
export type Progress = {
  version: 2;
  chars: Record<string, CharProgress>;
  lessons: Record<string, LessonProgress>; // by lessonKey
  classPractice?: Record<string, number>; // best score, 0 to 5, per class/direction/part
  journey?: Record<string, ExerciseProgress>; // by journeyKey
  srs?: Record<string, SrsEntry>; // by character or word
  daily?: Daily;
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
const LESSON_KEY = /^[0-9-]+:(\d+|c\d+(p\d+)?)$/;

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

const SINGLE_CHAR = /^.$/u;

const isCount = (x: unknown): x is number =>
  typeof x === 'number' && Number.isInteger(x) && x >= 0;

const isRecord = (x: unknown): x is Record<string, unknown> =>
  x !== null && typeof x === 'object';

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
  return { best: raw.best, at };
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
  const classPractice = normalizeMap(
    raw.classPractice,
    keyMatches(/^\d+:(zh-en|en-zh|listen-en|write):\d+$/),
    (value) =>
      typeof value === 'number' &&
      Number.isInteger(value) &&
      value >= 0 &&
      value <= 5
        ? value
        : undefined,
  );
  const journey = normalizeJourney(raw.journey);
  const srs = normalizeSrs(raw.srs);
  const history = normalizeHistory(raw.history);
  return {
    version: 2,
    chars,
    lessons: raw.version === 2 ? normalizeLessons(raw.lessons) : {},
    ...(classPractice ? { classPractice } : {}),
    ...(journey ? { journey } : {}),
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

export function bestGrades(p: Progress): BestGrades {
  return Object.fromEntries(
    Object.entries(p.chars).map(([c, v]) => [c, v.best]),
  );
}

// Keeps the best grade of a lesson exercise.
export function recordLesson(
  p: Progress,
  key: string,
  ex: ExerciseId,
  grade: Grade,
  at: number,
): Progress {
  const lesson = p.lessons[key] ?? {};
  const prev = lesson[ex];
  const best = prev && prev.best > grade ? prev.best : grade;
  return {
    ...p,
    lessons: { ...p.lessons, [key]: { ...lesson, [ex]: { best, at } } },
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
  if (!SRS_KEY.test(item)) return p;
  return {
    ...p,
    srs: { ...p.srs, [item]: srsAnswer(p.srs?.[item], right, at) },
  };
}

// XP for today, which also keeps the streak of days in a row.
export const gainXp = (p: Progress, xp: number, at: number): Progress =>
  xp > 0 ? logActivity({ ...p, daily: addXp(p.daily, xp, at) }, at, { xp }) : p;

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

type LessonStatus = {
  done: number; // exercises passed
  total: number;
  complete: boolean;
  started: boolean;
  lastAt: number;
};

// Exercises a lesson's status counts. Writing and picking whole words are extra practice, so adding it
// did not take "complete" away from lessons finished before it existed.
const COUNTED = EXERCISES.filter((ex) => ex !== 'wordWrite' && ex !== 'pick');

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

export const classPracticeKey = (
  lesson: number,
  direction: string,
  part: number,
) => `${lesson}:${direction}:${part}`;

export const classPracticeStars = (right: number, total: number) =>
  total > 0 ? Math.ceil((Math.max(0, Math.min(right, total)) / total) * 5) : 0;

export function recordClassPractice(
  p: Progress,
  key: string,
  score: number,
): Progress {
  return {
    ...p,
    classPractice: {
      ...p.classPractice,
      [key]: Math.max(p.classPractice?.[key] ?? 0, score),
    },
  };
}
