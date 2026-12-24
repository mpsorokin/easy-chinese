// Stored progress → valid Progress, and the migration from the oldest format. Pure data, no
// React or storage. The shape is in progressTypes.ts, the keys in progressKeys.ts, the class
// round history in practiceStats.ts; changes are in progressUpdates.ts, derived views in
// progressQueries.ts.
import { normalizeAttempts } from '@/entities/practice/model/charAttempts.ts';
import { isGrade, type BestGrades } from '@/entities/practice/model/grading.ts';
import { isExercise } from '@/entities/exercise/@x/practice.ts';
import { isSrsEntry, type SrsEntry } from '@/entities/practice/model/srs.ts';
import { isDaily } from '@/entities/practice/model/daily.ts';
import { normalizeMistakes } from '@/entities/practice/model/mistakes.ts';
import { isCount, isRecord } from '@/shared/lib/index.ts';
import {
  ACTIVITY_ID,
  CLASS_PRACTICE_KEY,
  DAY_KEY,
  GRAMMAR_PRACTICE_KEY,
  JOURNEY_KEY,
  LESSON_KEY,
  RESULT_REF,
  SINGLE_CHAR,
  SRS_KEY,
  STORY_PRACTICE_KEY,
  keyMatches,
  normalizeMap,
} from '@/entities/practice/model/progressKeys.ts';
import {
  normalizeClassPracticeStats,
  normalizeExerciseStats,
  normalizeGrammarPracticeStats,
  normalizeStoryPracticeStats,
} from '@/entities/practice/model/practiceStats.ts';
import {
  isStars,
  type CharProgress,
  type CopybookDay,
  type CopybookEntry,
  type DayActivity,
  type ExerciseProgress,
  type LessonProgress,
  type Progress,
} from '@/entities/practice/model/progressTypes.ts';

export * from '@/entities/practice/model/progressTypes.ts';
export {
  CLASS_PRACTICE_KEY,
  courseLessonKey,
  exerciseKey,
  isMistakesKey,
  isSrsKey,
  journeyKey,
  lessonKey,
  mistakesKey,
  practiceKey,
  type PracticeKind,
  type RoundStore,
} from '@/entities/practice/model/progressKeys.ts';
export {
  latestTries,
  mergePracticeStats,
  normalizeClassPracticeStats,
} from '@/entities/practice/model/practiceStats.ts';

function normalizeCharProgress(raw: unknown): CharProgress | undefined {
  if (!isRecord(raw)) return undefined;
  const attempts = normalizeAttempts(raw);
  if (!isGrade(raw.best) || !attempts) return undefined;
  const lastAt =
    typeof raw.lastAt === 'number' && raw.lastAt >= 0 ? raw.lastAt : 0;
  return {
    best: raw.best,
    ...attempts,
    lastAt,
  };
}

function normalizeExerciseProgress(raw: unknown): ExerciseProgress | undefined {
  if (!isRecord(raw) || !isGrade(raw.best)) return undefined;
  const at = typeof raw.at === 'number' && raw.at >= 0 ? raw.at : 0;
  return {
    best: raw.best,
    at,
    ...(isStars(raw.stars) && { stars: raw.stars }),
  };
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
      chars: count(v.chars),
      answers: count(v.answers),
    };
  });

const normalizeSrs = (raw: unknown) =>
  normalizeMap(raw, keyMatches(SRS_KEY), (v): SrsEntry | undefined =>
    isSrsEntry(v) ? { box: v.box, due: v.due } : undefined,
  );

function normalizeCopybookEntry(raw: unknown): CopybookEntry | undefined {
  if (!Array.isArray(raw)) return undefined;
  const [times, best, mistakes, at] = raw as unknown[];
  return isCount(times) && isGrade(best) && isCount(mistakes) && isCount(at)
    ? [times, best, mistakes, at]
    : undefined;
}
const normalizeCopybook = (raw: unknown) =>
  normalizeMap(raw, keyMatches(DAY_KEY), (day): CopybookDay | undefined =>
    normalizeMap(day, keyMatches(SINGLE_CHAR), normalizeCopybookEntry),
  );

const countOf = (value: unknown) => (isCount(value) ? value : undefined);

const stars = (value: unknown) => (isStars(value) ? value : undefined);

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
    keyMatches(CLASS_PRACTICE_KEY),
    stars,
  );
  const classPracticeStats = normalizeClassPracticeStats(
    raw.classPracticeStats,
  );
  const storyPractice = normalizeMap(
    raw.storyPractice,
    keyMatches(STORY_PRACTICE_KEY),
    stars,
  );
  const grammarPractice = normalizeMap(
    raw.grammarPractice,
    keyMatches(GRAMMAR_PRACTICE_KEY),
    stars,
  );
  const mistakes = normalizeMistakes(raw.mistakes);
  const journey = normalizeJourney(raw.journey);
  const srs = normalizeSrs(raw.srs);
  const history = normalizeHistory(raw.history);
  const storyPracticeStats = normalizeStoryPracticeStats(
    raw.storyPracticeStats,
  );
  const grammarPracticeStats = normalizeGrammarPracticeStats(
    raw.grammarPracticeStats,
  );
  const exerciseStats = normalizeExerciseStats(raw.exerciseStats);
  const copybook = normalizeCopybook(raw.copybook);
  const removed = normalizeMap(raw.removed, keyMatches(ACTIVITY_ID), countOf);
  const unlogged = normalizeMap(raw.unlogged, keyMatches(RESULT_REF), stars);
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
    ...(storyPracticeStats ? { storyPracticeStats } : {}),
    ...(grammarPractice ? { grammarPractice } : {}),
    ...(grammarPracticeStats ? { grammarPracticeStats } : {}),
    ...(exerciseStats ? { exerciseStats } : {}),
    ...(copybook ? { copybook } : {}),
    ...(journey ? { journey } : {}),
    ...(Object.keys(mistakes).length ? { mistakes } : {}),
    ...(srs ? { srs } : {}),
    ...(isDaily(raw.daily)
      ? { daily: { day: raw.daily.day, streak: raw.daily.streak } }
      : {}),
    ...(history ? { history } : {}),
    ...(removed ? { removed } : {}),
    ...(unlogged ? { unlogged } : {}),
  };
}

// Builds progress from the pre-v1 format, where only the best grade per character was kept.
export function migrateBestGrades(best: BestGrades): Progress {
  const chars: Record<string, CharProgress> = {};
  for (const [c, grade] of Object.entries(best))
    chars[c] = { best: grade, attempts: 1, mistakes: 0, lastAt: 0 };
  return { version: 2, chars, lessons: {} };
}
