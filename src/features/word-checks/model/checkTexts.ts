// What the checks page and the link to it say in one line each.
import { t } from '@/shared/i18n/index.ts';
import { formatDateTime, formatTimeLeft } from '@/shared/lib/index.ts';
import type { StagePlan } from '@/features/word-checks/model/checkPlan.ts';
import type { StartedCheck } from '@/features/word-checks/model/checkPools.ts';
import type { NextStep } from '@/features/word-checks/model/nextStep.ts';

type NextWord = Extract<NextStep, { kind: 'waiting' }>['next'];

// The next word with the time left, or that it became ready since the last look for words.
export function nextWordText({ word, stage, readyAt }: NextWord, now: number) {
  const status = t.wordStatus[stage];
  return readyAt <= now
    ? t.checks.nearestReady(word.w, status)
    : t.checks.nearest(
        word.w,
        status,
        formatTimeLeft(readyAt - now),
        formatDateTime(readyAt),
      );
}

export const progressText = ({ done, total, waiting }: StartedCheck) =>
  t.checks.progress(done, total, waiting.length);

// When enough words will be ready for a check, or how many are missing.
export const enoughText = (
  { opensAt }: { opensAt?: number },
  waiting: StagePlan['waiting'],
) =>
  opensAt === undefined
    ? t.checks.tooFew(waiting.length)
    : t.checks.enoughAt(formatDateTime(opensAt));

export function stepText(step: NextStep, now: number): string {
  switch (step.kind) {
    case 'started':
      return `${t.wordStatus[step.check.stage]} · ${progressText(step.check)}`;
    case 'ready':
      return t.checks.readyFor(
        step.check.words.length,
        t.wordStatus[step.check.stage],
      );
    case 'few':
      return t.checks.fewReady(step.readyWords, t.wordStatus[step.stage]);
    case 'waiting':
      return nextWordText(step.next, now);
    case 'idle':
      return t.checks.nobodyWaits;
    case 'none':
      return t.checks.markKnown;
  }
}
