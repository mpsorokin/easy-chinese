import { describe, expect, it } from 'vitest';
import {
  vocabulary,
  type AllWordDates,
  type WordStatuses,
} from '@/entities/vocabulary/index.ts';
import { emptyProgress, type CheckPool } from '@/entities/practice/index.ts';
import { checkPlan } from '@/features/word-checks/model/checkPlan.ts';
import { startedChecks } from '@/features/word-checks/model/checkPools.ts';
import { stepText } from '@/features/word-checks/model/checkTexts.ts';
import { nextStep } from '@/features/word-checks/model/nextStep.ts';
import { t } from '@/shared/i18n/en.ts';

const HOUR = 3_600_000;
const NOW = new Date(2026, 11, 24, 9).getTime();
const names = vocabulary.slice(0, 30).map(({ w }) => w);

// One known word per entry of `hours`, known for so long.
function step(hours: number[], pools: Record<string, CheckPool> = {}) {
  const statuses: WordStatuses = {};
  const dates: AllWordDates = {};
  hours.forEach((h, i) => {
    statuses[names[i]!] = 'known';
    dates[names[i]!] = { known: NOW - h * HOUR };
  });
  const plan = checkPlan({
    words: vocabulary,
    statuses,
    dates,
    times: {},
    checks: startedChecks({ ...emptyProgress(), checkPools: pools }),
    checkedAt: NOW,
    now: NOW,
  });
  return nextStep(plan, statuses);
}
const pool = (from: number, at: number): CheckPool => ({
  stage: 'check1',
  words: names.slice(from, from + 6),
  at,
});
const many = (n: number, hours: number) => Array<number>(n).fill(hours);

describe('nextStep', () => {
  it('goes on with the check started last before a new one', () => {
    const found = step(many(20, 200), {
      'check1-20261220-a': pool(0, 5),
      'check1-20261221-b': pool(6, 9),
    });
    expect(found).toMatchObject({
      kind: 'started',
      check: { id: 'check1-20261221-b' },
    });
    expect(stepText(found, NOW)).toBe('Check 1 · 0 of 5 exercises');
  });

  it('starts a new check when none is under way', () => {
    const found = step(many(7, 200));
    expect(found.kind).toBe('ready');
    expect(stepText(found, NOW)).toBe('7 words ready for Check 1');
  });

  it('tells how many words are ready when they are too few', () => {
    const found = step([...many(4, 200), 100, 100]);
    expect(found).toEqual({
      kind: 'few',
      stage: 'check1',
      readyWords: 4,
      opensAt: NOW + 68 * HOUR,
    });
    expect(stepText(found, NOW)).toBe('4 of 6 words ready for Check 1');
    // With no sixth word at all, there is no date.
    expect(step(many(4, 200))).not.toHaveProperty('opensAt');
  });

  it('names the next word, or why there is none', () => {
    expect(step(many(3, 100))).toMatchObject({
      kind: 'waiting',
      next: { word: { w: names[0] }, stage: 'check1' },
    });
    expect(step([])).toEqual({ kind: 'none' });
    expect(stepText({ kind: 'none' }, NOW)).toBe(t.checks.markKnown);
    // Every word mastered.
    expect(nextStep([], { [names[0]!]: 'mastered' })).toEqual({ kind: 'idle' });
  });
});
