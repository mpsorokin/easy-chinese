// The finished rounds kept per class practice round, for the printed lesson results:
// reading them from storage or a backup, and merging two devices' history.
import { isCount, isRecord, mergeRecords } from '@/shared/lib/index.ts';
import {
  CLASS_PRACTICE_KEY,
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
export const mergePracticeStats = (
  current: Record<string, PracticeStats> | undefined,
  incoming: Record<string, PracticeStats>,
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
