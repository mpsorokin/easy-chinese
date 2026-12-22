import { describe, expect, it } from 'vitest';
import {
  addAttempt,
  mergeAttempts,
  normalizeAttempts,
  type AttemptHistory,
} from '@/entities/practice/model/charAttempts.ts';
import { mergeProgress } from '@/entities/practice/model/mergeProgress.ts';
import {
  emptyProgress,
  normalizeProgress,
} from '@/entities/practice/model/progress.ts';
import { recordAttempt } from '@/entities/practice/model/progressUpdates.ts';

// Saved before attempts had a time.
const old: AttemptHistory = { attempts: 5, mistakes: 4 };

describe('addAttempt', () => {
  it('starts a log, keeping the totals of an older entry as its base', () => {
    expect(addAttempt(undefined, 10, 2)).toEqual({
      attempts: 1,
      mistakes: 2,
      log: [[10, 2]],
    });
    expect(addAttempt(old, 10, 2)).toEqual({
      attempts: 6,
      mistakes: 6,
      base: old,
      log: [[10, 2]],
    });
  });
});

describe('mergeAttempts', () => {
  it('adds up what two devices wrote apart', () => {
    const phone = addAttempt(old, 10, 0);
    const laptop = addAttempt(old, 20, 3);
    const merged = mergeAttempts(phone, laptop);
    expect(merged).toEqual({
      attempts: 7,
      mistakes: 7,
      base: old,
      log: [
        [10, 0],
        [20, 3],
      ],
    });
    expect(mergeAttempts(laptop, phone)).toEqual(merged);
    expect(mergeAttempts(merged, phone)).toEqual(merged);
    expect(mergeAttempts(laptop, merged)).toEqual(merged);
  });

  it('gives three devices the same result in any order', () => {
    const shared = addAttempt(old, 10, 1);
    const [a, b, c] = [
      addAttempt(shared, 20, 0),
      addAttempt(shared, 15, 2),
      addAttempt({ attempts: 5, mistakes: 6 }, 30, 1),
    ] as const;
    const merged = mergeAttempts(mergeAttempts(a, b), c);
    expect(merged).toMatchObject({ attempts: 9, mistakes: 10 });
    expect(mergeAttempts(a, mergeAttempts(b, c))).toEqual(merged);
    expect(mergeAttempts(mergeAttempts(c, a), b)).toEqual(merged);
  });

  it('keeps the longer of two old entries, then the one with more mistakes', () => {
    const other = { attempts: 5, mistakes: 6 };
    expect(mergeAttempts(old, { attempts: 2, mistakes: 9 })).toEqual(old);
    expect(mergeAttempts(old, other)).toEqual(other);
    expect(mergeAttempts(other, old)).toEqual(other);
  });

  it('adds new attempts to an old backup', () => {
    const now = addAttempt(old, 10, 2);
    expect(mergeAttempts(now, old)).toEqual(now);
    expect(mergeAttempts(old, now)).toEqual(now);
  });
});

describe('normalizeAttempts', () => {
  it('keeps old entries, and counts the totals from the log', () => {
    expect(normalizeAttempts(old)).toEqual(old);
    expect(
      normalizeAttempts({ attempts: 1, mistakes: 1, base: old, log: [[9, 2]] }),
    ).toEqual({ attempts: 6, mistakes: 6, base: old, log: [[9, 2]] });
  });

  it('drops a broken log but not the totals', () => {
    for (const broken of [
      { log: 'x' },
      { log: [] },
      { log: [[1]] },
      { log: [[1, -1]] },
      { log: [[9, 2]], base: { attempts: 'x', mistakes: 0 } },
    ])
      expect(normalizeAttempts({ ...old, ...broken })).toEqual(old);
    expect(normalizeAttempts({ attempts: 1 })).toBeUndefined();
    expect(normalizeAttempts(null)).toBeUndefined();
  });
});

it('keeps the log when progress is saved, loaded and merged', () => {
  const write = (at: number, mistakes: number) =>
    recordAttempt(emptyProgress(), {
      char: '好',
      mode: 'copybook',
      grade: 2,
      mistakes,
      at,
    });
  const merged = mergeProgress(write(10, 1), write(20, 3));
  expect(merged.chars['好']).toEqual({
    best: 2,
    attempts: 2,
    mistakes: 4,
    lastAt: 20,
    log: [
      [10, 1],
      [20, 3],
    ],
  });
  expect(normalizeProgress(JSON.parse(JSON.stringify(merged)))).toEqual(merged);
});
