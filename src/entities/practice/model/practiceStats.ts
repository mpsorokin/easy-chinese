// The finished rounds kept per exercise, for the statistics and the printed lesson results:
// reading them from storage or a backup, and merging two devices' history.
import { isCount, isRecord, mergeRecords } from '@/shared/lib/index.ts';
import {
  CHECK_STATS_KEY,
  CLASS_STATS_KEY,
  EXERCISE_STATS_KEY,
  GRAMMAR_PRACTICE_KEY,
  STORY_STATS_KEY,
  keyMatches,
  normalizeMap,
} from '@/entities/practice/model/progressKeys.ts';
import {
  isStars,
  PRACTICE_TRIES,
  type PracticeStats,
  type PracticeTry,
} from '@/entities/practice/model/progressTypes.ts';

function normalizePracticeTry(raw: unknown): PracticeTry | undefined {
  if (!isRecord(raw)) return undefined;
  const { stars, right, total, at, seconds } = raw;
  if (
    !isStars(stars) ||
    !isCount(right) ||
    !isCount(total) ||
    right > total ||
    !isCount(at)
  )
    return undefined;
  return { stars, right, total, at, ...(isCount(seconds) && { seconds }) };
}

export const bestStars = (tries: readonly PracticeTry[]): number =>
  Math.max(-1, ...tries.map(({ stars }) => stars));

// The latest PRACTICE_TRIES tries, oldest first. A better one than all of these takes the
// place of the oldest, so the best score can always be told from the tries.
export function latestTries(tries: PracticeTry[]): PracticeTry[] {
  const sorted = [...tries].sort((a, b) => a.at - b.at);
  const latest = sorted.slice(-PRACTICE_TRIES);
  const dropped = sorted.slice(0, -PRACTICE_TRIES);
  const best = bestStars(dropped);
  const top = dropped.filter(({ stars }) => stars === best).at(-1);
  return top && best > bestStars(latest) ? [top, ...latest.slice(1)] : latest;
}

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

// The tries of every key of a store; undefined when none.
const normalizeStats = (keys: RegExp) => (raw: unknown) =>
  normalizeMap(raw, keyMatches(keys), normalizePracticeStats);
export const normalizeClassPracticeStats = normalizeStats(CLASS_STATS_KEY);
export const normalizeStoryPracticeStats = normalizeStats(STORY_STATS_KEY);
export const normalizeGrammarPracticeStats =
  normalizeStats(GRAMMAR_PRACTICE_KEY);
export const normalizeCheckPracticeStats = normalizeStats(CHECK_STATS_KEY);
export const normalizeExerciseStats = normalizeStats(EXERCISE_STATS_KEY);

// The tries of both devices, each once (the same finish time means the same try).
export const mergePracticeStats = (
  current: Record<string, PracticeStats> | undefined,
  incoming: Record<string, PracticeStats> | undefined,
): Record<string, PracticeStats> =>
  mergeRecords(current, incoming, (a, b) => {
    const known = new Set(a.tries.map(({ at }) => at));
    return {
      tries: latestTries([
        ...a.tries,
        ...b.tries.filter(({ at }) => !known.has(at)),
      ]),
    };
  });
