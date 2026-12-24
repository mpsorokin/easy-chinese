// Which checks can be started, and when the next words are ready. Pure data.
import { classTranslationParts } from '@/entities/class-lesson/index.ts';
import {
  checkReadyAt,
  type AllWordDates,
  type WordStatuses,
  type WordTimes,
} from '@/entities/vocabulary/index.ts';
import {
  CHECK_MAX,
  CHECK_MIN,
  CHECK_STAGES,
  type CheckStage,
} from '@/shared/config/index.ts';
import type { HskWord } from '@/shared/content/index.ts';
import { localDate } from '@/shared/lib/index.ts';
import type { StartedCheck } from '@/features/word-checks/model/checkPools.ts';

export type ReadyCheck = { id: string; stage: CheckStage; words: HskWord[] };
export type WaitingWord = { word: HskWord; readyAt: number };

export type StagePlan = {
  stage: CheckStage;
  started: StartedCheck[]; // not finished yet
  ready: ReadyCheck[];
  // The words in no check, the first ready one first: short of a pool, or still too early.
  waiting: WaitingWord[];
  // How many of them are ready, though too few for a pool.
  readyWords: number;
  next?: WaitingWord; // the first that is not ready yet
  opensAt?: number; // when enough words will be ready, if there is no pool to start
};

// The same words on the same day make the same id, so a check started on two devices before
// they synced is one (FNV-1a; not for security).
function poolId(stage: CheckStage, words: readonly HskWord[], at: number) {
  let hash = 0x811c9dc5;
  for (const char of words
    .map(({ w }) => w)
    .sort()
    .join('、')) {
    hash = Math.imul(hash ^ char.codePointAt(0)!, 0x01000193);
  }
  const day = localDate(at).replaceAll('-', '');
  return `${stage}-${day}-${(hash >>> 0).toString(36)}`;
}

// The checks of every stage as of `checkedAt`. A started check keeps its words; the others
// are put together anew each time, so that new words fill them up.
export function checkPlan({
  words,
  statuses,
  dates,
  times,
  checks,
  checkedAt,
}: {
  words: readonly HskWord[];
  statuses: WordStatuses;
  dates: AllWordDates;
  times: WordTimes; // of the changes by hand
  checks: readonly StartedCheck[];
  checkedAt: number;
}): StagePlan[] {
  return CHECK_STAGES.map((stage) => {
    const ofStage = checks.filter((check) => check.stage === stage);
    // A word set back to Known by hand after its check was started waits for a new one.
    const taken = new Set(
      ofStage.flatMap((check) =>
        check.words.filter((w) => (times[w] ?? 0) <= check.at),
      ),
    );
    const free = words
      .flatMap((word): WaitingWord[] => {
        const readyAt = checkReadyAt(stage, statuses[word.w], dates[word.w]);
        return readyAt === undefined || taken.has(word.w)
          ? []
          : [{ word, readyAt }];
      })
      .sort((a, b) => a.readyAt - b.readyAt || (a.word.w < b.word.w ? -1 : 1));
    const early = free.findIndex(({ readyAt }) => readyAt > checkedAt);
    const readyWords = early < 0 ? free.length : early;
    const enough = readyWords >= CHECK_MIN;
    const pools = enough
      ? classTranslationParts(
          free.slice(0, readyWords).map(({ word }) => word),
          CHECK_MAX,
          CHECK_MIN,
        )
      : [];
    const next = free[readyWords];
    const opensAt = enough ? undefined : free[CHECK_MIN - 1]?.readyAt;
    return {
      stage,
      started: ofStage.filter(
        ({ finished, entries }) => !finished && entries.length > 0,
      ),
      ready: pools.map((pool) => ({
        id: poolId(stage, pool, checkedAt),
        stage,
        words: pool,
      })),
      waiting: enough ? free.slice(readyWords) : free,
      readyWords: enough ? 0 : readyWords,
      ...(next && { next }),
      ...(opensAt !== undefined && { opensAt }),
    };
  });
}

// The first word of any stage to become ready.
export const nextWord = (
  plan: readonly StagePlan[],
): (WaitingWord & { stage: CheckStage }) | undefined =>
  plan
    .flatMap(({ stage, next }) => (next ? [{ ...next, stage }] : []))
    .sort((a, b) => a.readyAt - b.readyAt)[0];

export const readyCount = (plan: readonly StagePlan[]) =>
  plan.reduce((sum, { ready }) => sum + ready.length, 0);

// The words that can be checked now, those too few for a check of their stage too.
export const readyWordCount = (plan: readonly StagePlan[]) =>
  plan.reduce(
    (sum, { ready, readyWords }) =>
      sum + readyWords + ready.reduce((n, { words }) => n + words.length, 0),
    0,
  );
