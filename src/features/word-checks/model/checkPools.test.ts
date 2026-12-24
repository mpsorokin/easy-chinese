import { describe, expect, it } from 'vitest';
import {
  emptyProgress,
  normalizeProgress,
  practiceKey,
  type Progress,
} from '@/entities/practice/index.ts';
import { vocabulary } from '@/entities/vocabulary/index.ts';
import {
  checkUnit,
  passedChecks,
  startedCheck,
  startedChecks,
} from '@/features/word-checks/model/checkPools.ts';
import {
  checkReport,
  stageReports,
} from '@/features/word-checks/model/checkReport.ts';
import { choiceModes } from '@/shared/config/index.ts';

const ID = 'check1-20261224-abc';
const words = vocabulary
  .filter(({ w }) => /^\p{Script=Han}+$/u.test(w))
  .slice(0, 6)
  .map(({ w }) => w);
const [first, second] = words as [string, string];

function progress(modes: readonly string[], more: Partial<Progress> = {}) {
  const raw: Progress = {
    ...emptyProgress(),
    checkPools: { [ID]: { stage: 'check1', words, at: 10 } },
    checkPracticeStats: Object.fromEntries(
      modes.map((mode, i) => [
        practiceKey(ID, mode, 1),
        {
          tries: [
            { stars: 4, right: 5, total: 6, at: 100 + i, seconds: 60 },
            { stars: 5, right: 6, total: 6, at: 900 + i, seconds: 60 },
          ],
        },
      ]),
    ),
    ...more,
  };
  // As it comes back from storage or another device.
  const saved = normalizeProgress(JSON.parse(JSON.stringify(raw)));
  expect(saved).toEqual(raw);
  return saved!;
}

describe('a started check', () => {
  it('passes its words after every exercise, the writing aside', () => {
    const some = progress(choiceModes.slice(1));
    expect(startedCheck(some, ID)).toMatchObject({ done: 4, finished: false });
    expect(passedChecks(some)).toEqual([]);

    const all = progress(choiceModes);
    expect(startedCheck(all, ID)).toMatchObject({ done: 5, finished: true });
    // From the first time all were finished, not from a later repetition.
    expect(passedChecks(all)).toEqual(
      words.map((word) => ({ word, stage: 'check1', startedAt: 10, at: 104 })),
    );
  });

  it('holds a missed word back until its mistakes are worked through', () => {
    const p = progress(choiceModes, {
      mistakes: {
        [`check:${ID}:${first}`]: { at: 50 },
        [`check:${ID}:${second}`]: { at: 50, doneAt: 500 },
      },
    });
    expect(startedCheck(p, ID)).toMatchObject({
      waiting: [first],
      finished: false,
    });
    const passed = new Map(passedChecks(p).map((one) => [one.word, one.at]));
    expect(passed.has(first)).toBe(false);
    expect(passed.get(second)).toBe(500);
    expect(passed.size).toBe(5);
    expect(checkReport(p, startedCheck(p, ID)!)).toEqual({
      words: 6,
      missed: 2,
      right: 55,
      answers: 60,
      seconds: 600,
    });
  });

  it('is counted in its stage', () => {
    const p = progress(choiceModes);
    const [one, two] = stageReports(p, startedChecks(p), {
      [first]: 'mastered',
      [second]: 'check1',
      你: 'known',
    });
    expect(one).toMatchObject({ passed: 2, finished: 1, started: 1, words: 6 });
    expect(two).toMatchObject({ passed: 1, finished: 0, started: 0, words: 0 });
  });

  it('numbers the checks of one day and drops damaged ones', () => {
    const pool = { stage: 'check1', words, at: 10 };
    const p = normalizeProgress({
      ...emptyProgress(),
      checkPools: {
        [ID]: pool,
        'check1-20261224-def': { ...pool, at: 20 },
        'check2-20261224-abc': { ...pool, stage: 'check2' },
        'check1-20261224-bad': { ...pool, stage: 'known' },
        nonsense: pool,
      },
    })!;
    const titles = startedChecks(p).map(({ title }) => title);
    expect(titles).toHaveLength(3);
    expect(titles[0]).toMatch(/^Check 1 · .* · II$/);
    expect(titles[1]).toMatch(/^Check 2 · [^·]*$/);
    expect(titles[2]).toMatch(/^Check 1 · .* · I$/);
  });

  it('takes the wrong options from known words once there are enough', () => {
    const check = startedCheck(progress(['zh-en']), ID)!;
    expect(checkUnit(check, {}).pool).toHaveLength(vocabulary.length);
    const known = Object.fromEntries(
      vocabulary.slice(0, 40).map(({ w }) => [w, 'check1' as const]),
    );
    expect(checkUnit(check, known).pool).toHaveLength(40);
  });
});
