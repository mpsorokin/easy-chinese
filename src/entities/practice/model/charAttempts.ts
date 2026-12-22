// The finished writings of one character, each with its time, so the histories of two
// devices add up: the same time is the same attempt and counts once. Pure data.
import { isCount, isRecord } from '@/shared/lib/index.ts';

export type AttemptTotals = { attempts: number; mistakes: number };
export type AttemptEntry = [at: number, mistakes: number];

// The attempts of a character as stored. `attempts` and `mistakes` are the totals over
// `base` and `log`; an entry saved before the log existed has the totals only.
export type AttemptHistory = AttemptTotals & {
  base?: AttemptTotals; // attempts made before the log existed, if any
  log?: AttemptEntry[]; // the attempts since, oldest first
};

const NONE: AttemptTotals = { attempts: 0, mistakes: 0 };

// What was counted without a time: everything, in an entry with no log.
const baseOf = ({
  attempts,
  mistakes,
  base,
  log,
}: AttemptHistory): AttemptTotals =>
  log ? (base ?? NONE) : { attempts, mistakes };

const history = (base: AttemptTotals, log: AttemptEntry[]): AttemptHistory => ({
  attempts: base.attempts + log.length,
  mistakes: base.mistakes + log.reduce((sum, [, n]) => sum + n, 0),
  ...(log.length > 0 && { ...(base.attempts > 0 && { base }), log }),
});

export const addAttempt = (
  prev: AttemptHistory | undefined,
  at: number,
  mistakes: number,
): AttemptHistory =>
  history(prev ? baseOf(prev) : NONE, [...(prev?.log ?? []), [at, mistakes]]);

// Attempts without a time cannot be told apart, so the longer history stands for both.
function mergeBase(a: AttemptTotals, b: AttemptTotals): AttemptTotals {
  if (a.attempts !== b.attempts) return a.attempts > b.attempts ? a : b;
  return a.mistakes >= b.mistakes ? a : b;
}

// The attempts of both devices, each once. The result is the same from either side, and
// merging again adds nothing.
export function mergeAttempts(
  a: AttemptHistory,
  b: AttemptHistory,
): AttemptHistory {
  const log = new Map<number, number>();
  for (const [at, mistakes] of [...(a.log ?? []), ...(b.log ?? [])])
    log.set(at, Math.max(log.get(at) ?? 0, mistakes));
  return history(
    mergeBase(baseOf(a), baseOf(b)),
    [...log].sort((x, y) => x[0] - y[0]),
  );
}

const isEntry = (x: unknown): x is AttemptEntry =>
  Array.isArray(x) && x.length === 2 && isCount(x[0]) && isCount(x[1]);

// Undefined without valid totals. A broken log is dropped and the totals stay.
export function normalizeAttempts(raw: unknown): AttemptHistory | undefined {
  if (!isRecord(raw)) return undefined;
  const { attempts, mistakes, base, log } = raw;
  if (!isCount(attempts) || !isCount(mistakes)) return undefined;
  if (!Array.isArray(log) || !log.length || !log.every(isEntry))
    return { attempts, mistakes };
  if (base === undefined) return history(NONE, log);
  if (!isRecord(base) || !isCount(base.attempts) || !isCount(base.mistakes))
    return { attempts, mistakes };
  return history({ attempts: base.attempts, mistakes: base.mistakes }, log);
}
