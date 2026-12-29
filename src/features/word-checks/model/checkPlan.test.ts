import { describe, expect, it } from 'vitest';
import {
  vocabulary,
  type AllWordDates,
  type WordStatuses,
  type WordTimes,
} from '@/entities/vocabulary/index.ts';
import { emptyProgress, type CheckPool } from '@/entities/practice/index.ts';
import {
  checkPlan,
  nextWord,
  readyCount,
} from '@/features/word-checks/model/checkPlan.ts';
import { startedChecks } from '@/features/word-checks/model/checkPools.ts';

const HOUR = 3_600_000;
const NOW = new Date(2026, 11, 24, 9).getTime();
const words = vocabulary.slice(0, 60);
const names = words.map(({ w }) => w);

// The first `n` words became known `hours` before now, each a minute after the one before.
function plan(
  n: number,
  hours: number,
  {
    pools = {},
    times = {},
    checkedAt = NOW,
  }: {
    pools?: Record<string, CheckPool>;
    times?: WordTimes;
    checkedAt?: number;
  } = {},
) {
  const statuses: WordStatuses = {};
  const dates: AllWordDates = {};
  names.slice(0, n).forEach((w, i) => {
    statuses[w] = 'known';
    dates[w] = { known: NOW - hours * HOUR + i * 60_000 };
  });
  return checkPlan({
    words,
    statuses,
    dates,
    times,
    checks: startedChecks({ ...emptyProgress(), checkPools: pools }),
    checkedAt,
    now: NOW,
  });
}
const first = (stages: ReturnType<typeof plan>) => stages[0]!;

describe('checkPlan', () => {
  it.each([
    [5, []],
    [6, [6]],
    [15, [15]],
    [16, [8, 8]],
    [19, [10, 9]],
    [40, [14, 13, 13]],
  ])('splits %i ready words evenly, at most 15 each', (n, sizes) => {
    const { ready } = first(plan(n, 200));
    expect(ready.map((check) => check.words.length)).toEqual(sizes);
  });

  it('waits 168 hours after Known', () => {
    expect(first(plan(6, 167)).ready).toEqual([]);
    // The sixth word is five minutes behind the first.
    const early = first(plan(6, 168));
    expect(early.ready).toEqual([]);
    expect(early.readyWords).toBe(1);
    expect(early.next?.word.w).toBe(names[1]);
    expect(early.next?.readyAt).toBe(NOW + 60_000);
    expect(early.opensAt).toBe(NOW + 5 * 60_000);
    expect(first(plan(6, 168.5)).ready).toHaveLength(1);
  });

  it('counts the words ready since the last look until there is a check', () => {
    // The first five were ready at the look, the sixth is ready only now.
    const checkedAt = NOW - 30_000;
    const hours = 168 + 5 / 60;
    expect(first(plan(5, hours, { checkedAt })).readyWords).toBe(5);
    const [check, ...more] = first(plan(6, hours, { checkedAt })).ready;
    expect(check?.words).toHaveLength(6);
    expect(more).toEqual([]);
    // The seventh joins by itself too, as there was no check at the look.
    const late = first(plan(7, hours + 1 / 60, { checkedAt: NOW - 90_000 }));
    expect(late.ready.map(({ words }) => words.length)).toEqual([7]);
    // With a check at the look, it waits for the next one.
    const seven = first(plan(7, 168 + 6 / 60, { checkedAt }));
    expect(seven.ready.map(({ words }) => words.length)).toEqual([6]);
    expect(seven.next?.readyAt).toBe(NOW);
  });

  it('checks each stage from the one before, the last after 320 hours', () => {
    const at = (hours: number) => NOW - hours * HOUR;
    const six = names.slice(0, 6);
    const of = (hours: number, stage: 'check1' | 'check2') =>
      checkPlan({
        words,
        statuses: Object.fromEntries(six.map((w) => [w, stage])),
        dates: Object.fromEntries(
          six.map((w) => [w, { known: 0, [stage]: at(hours) }]),
        ),
        times: {},
        checks: [],
        checkedAt: NOW,
        now: NOW,
      }).map(({ ready }) => ready.length);
    expect(of(168, 'check1')).toEqual([0, 1, 0]);
    expect(of(319, 'check2')).toEqual([0, 0, 0]);
    expect(of(320, 'check2')).toEqual([0, 0, 1]);
  });

  it('keeps the words of a started check out of the others', () => {
    const id = 'check1-20261220-abc';
    const pool = { stage: 'check1', words: names.slice(0, 6), at: 5 } as const;
    const pools = { [id]: { ...pool, words: [...pool.words] } };
    const stage = first(plan(12, 200, { pools }));
    expect(stage.started.map((check) => check.id)).toEqual([id]);
    expect(stage.ready.map((check) => check.words.map(({ w }) => w))).toEqual([
      names.slice(6, 12),
    ]);
    // Set back to Known by hand since, a word is checked anew.
    const again = first(plan(12, 200, { pools, times: { [names[0]!]: 9 } }));
    expect(again.ready[0]!.words).toHaveLength(7);
  });

  it('gives the same words the same id', () => {
    const id = first(plan(6, 200)).ready[0]!.id;
    expect(id).toMatch(/^check1-20261224-[a-z\d]+$/);
    expect(first(plan(6, 300)).ready[0]!.id).toBe(id);
    expect(first(plan(7, 200)).ready[0]!.id).not.toBe(id);
  });

  it('tells the next word and how many checks are ready', () => {
    expect(readyCount(plan(40, 200))).toBe(3);
    expect(nextWord(plan(40, 200))).toBeUndefined();
    expect(nextWord(plan(3, 100))).toMatchObject({
      stage: 'check1',
      word: { w: names[0] },
      readyAt: NOW + 68 * HOUR,
    });
  });
});
