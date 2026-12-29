// What the learner can do about the checks now: the link in My Vocabulary and the top of the
// checks page tell the same. Pure data.
import {
  isKnownStatus,
  type WordStatuses,
} from '@/entities/vocabulary/index.ts';
import type { CheckStage } from '@/shared/config/index.ts';
import {
  nextWord,
  type ReadyCheck,
  type StagePlan,
  type WaitingWord,
} from '@/features/word-checks/model/checkPlan.ts';
import type { StartedCheck } from '@/features/word-checks/model/checkPools.ts';

export type NextStep =
  | { kind: 'started'; check: StartedCheck } // the one started last
  | { kind: 'ready'; check: ReadyCheck }
  // Some words of one stage are ready, but too few for a check.
  | { kind: 'few'; stage: CheckStage; readyWords: number; opensAt?: number }
  | { kind: 'waiting'; next: WaitingWord & { stage: CheckStage } }
  | { kind: 'idle' } // no known word is left to check
  | { kind: 'none' }; // no known words yet

export function nextStep(
  plan: readonly StagePlan[],
  statuses: WordStatuses,
): NextStep {
  const [started] = plan
    .flatMap((stage) => stage.started)
    .sort((a, b) => b.at - a.at);
  if (started) return { kind: 'started', check: started };

  const [ready] = plan.flatMap((stage) => stage.ready);
  if (ready) return { kind: 'ready', check: ready };

  const [few] = plan
    .filter(({ readyWords }) => readyWords > 0)
    .sort((a, b) => b.readyWords - a.readyWords);
  if (few) {
    const { stage, readyWords, opensAt } = few;
    return {
      kind: 'few',
      stage,
      readyWords,
      ...(opensAt !== undefined && { opensAt }),
    };
  }

  const next = nextWord(plan);
  if (next) return { kind: 'waiting', next };
  return {
    kind: Object.values(statuses).some(isKnownStatus) ? 'idle' : 'none',
  };
}
