// What the checks page and the link to it say in one line each.
import { t } from '@/shared/i18n/index.ts';
import { formatDateTime, formatTimeLeft } from '@/shared/lib/index.ts';
import {
  nextWord,
  readyCount,
  readyWordCount,
  type StagePlan,
} from '@/features/word-checks/model/checkPlan.ts';

export const availableText = (plan: readonly StagePlan[]) =>
  t.checks.available(readyWordCount(plan), readyCount(plan));

// The time left until the next word is ready.
export function timeLeftText(plan: readonly StagePlan[], now: number) {
  const next = nextWord(plan);
  if (!next) return t.stats.none;
  return next.readyAt <= now
    ? t.checks.now
    : formatTimeLeft(next.readyAt - now);
}

// The next word, with the time left or only its date; undefined when none waits.
export function nearestText(
  plan: readonly StagePlan[],
  now: number,
  withTimeLeft = true,
) {
  const next = nextWord(plan);
  if (!next) return undefined;
  const { word, stage, readyAt } = next;
  // Ready since the last look for words.
  if (readyAt <= now) return t.checks.nearestReady(word.w, t.wordStatus[stage]);
  if (!withTimeLeft)
    return t.checks.nearestDate(
      word.w,
      t.wordStatus[stage],
      formatDateTime(readyAt),
    );
  return t.checks.nearest(
    word.w,
    t.wordStatus[stage],
    formatTimeLeft(readyAt - now),
    formatDateTime(readyAt),
  );
}
