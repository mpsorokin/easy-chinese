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

// Saved before attempts could be told apart.
const old: AttemptHistory = { attempts: 5, mistakes: 4 };
// Saved while every attempt was kept with its time.
const logged: AttemptHistory = {
  attempts: 7,
  mistakes: 6,
  base: old,
  log: [
    [10, 2],
    [20, 0],
  ],
};

describe('addAttempt', () => {
  it('counts by device, keeping the totals of an older entry as its base', () => {
    expect(addAttempt(undefined, 'a', 2)).toEqual({
      attempts: 1,
      mistakes: 2,
      devices: { a: [1, 2] },
    });
    expect(addAttempt(addAttempt(old, 'a', 2), 'a', 1)).toEqual({
      attempts: 7,
      mistakes: 7,
      base: old,
      devices: { a: [2, 3] },
    });
  });

  it('keeps an older list of attempts as it is', () => {
    expect(addAttempt(logged, 'a', 1)).toEqual({
      ...logged,
      attempts: 8,
      mistakes: 7,
      devices: { a: [1, 1] },
    });
  });

  it('does not grow with the number of attempts', () => {
    let entry = addAttempt(undefined, 'a', 0);
    for (let i = 1; i < 1000; i++) entry = addAttempt(entry, 'a', 1);
    expect(entry).toEqual({
      attempts: 1000,
      mistakes: 999,
      devices: { a: [1000, 999] },
    });
  });
});

describe('mergeAttempts', () => {
  it('adds up what two devices wrote apart', () => {
    const phone = addAttempt(old, 'phone', 0);
    const laptop = addAttempt(old, 'laptop', 3);
    const merged = mergeAttempts(phone, laptop);
    expect(merged).toEqual({
      attempts: 7,
      mistakes: 7,
      base: old,
      devices: { phone: [1, 0], laptop: [1, 3] },
    });
    expect(mergeAttempts(laptop, phone)).toEqual(merged);
    expect(mergeAttempts(merged, phone)).toEqual(merged);
    expect(mergeAttempts(laptop, merged)).toEqual(merged);
  });

  it('takes the later count of the same device', () => {
    const before = addAttempt(logged, 'phone', 1);
    const after = addAttempt(before, 'phone', 0);
    expect(mergeAttempts(before, after)).toEqual(after);
    expect(mergeAttempts(after, before)).toEqual(after);
  });

  it('gives three devices the same result in any order', () => {
    const shared = addAttempt(logged, 'a', 1);
    const [a, b, c] = [
      addAttempt(shared, 'a', 0),
      addAttempt(shared, 'b', 2),
      addAttempt({ attempts: 5, mistakes: 6 }, 'c', 1),
    ] as const;
    const merged = mergeAttempts(mergeAttempts(a, b), c);
    // 5 of the base, 2 of the list, then 2, 1 and 1 of the devices.
    expect(merged).toMatchObject({ attempts: 11, mistakes: 12 });
    expect(mergeAttempts(a, mergeAttempts(b, c))).toEqual(merged);
    expect(mergeAttempts(mergeAttempts(c, a), b)).toEqual(merged);
  });

  it('puts two older lists together, each attempt once', () => {
    const one: AttemptHistory = { attempts: 1, mistakes: 2, log: [[10, 2]] };
    const two: AttemptHistory = { attempts: 1, mistakes: 0, log: [[20, 0]] };
    const both = { attempts: 2, mistakes: 2, log: [...one.log!, ...two.log!] };
    expect(mergeAttempts(two, one)).toEqual(both);
    expect(mergeAttempts(both, one)).toEqual(both);
  });

  it('keeps the longer of two old entries, then the one with more mistakes', () => {
    const other = { attempts: 5, mistakes: 6 };
    expect(mergeAttempts(old, { attempts: 2, mistakes: 9 })).toEqual(old);
    expect(mergeAttempts(old, other)).toEqual(other);
    expect(mergeAttempts(other, old)).toEqual(other);
  });

  it('adds new attempts to an old backup', () => {
    const now = addAttempt(old, 'a', 2);
    expect(mergeAttempts(now, old)).toEqual(now);
    expect(mergeAttempts(old, now)).toEqual(now);
  });
});

describe('normalizeAttempts', () => {
  it('keeps entries of every age, and counts the totals from their parts', () => {
    const now = addAttempt(logged, 'a', 1);
    for (const entry of [old, logged, now]) {
      expect(normalizeAttempts(entry)).toEqual(entry);
      if (entry !== old)
        expect(normalizeAttempts({ ...entry, attempts: 1 })).toEqual(entry);
    }
  });

  it('drops broken parts but not the totals', () => {
    for (const broken of [
      { log: 'x' },
      { log: [] },
      { log: [[1]] },
      { log: [[1, -1]] },
      { log: [[9, 2]], base: { attempts: 'x', mistakes: 0 } },
      { devices: {} },
      { devices: { a: [1] } },
      { devices: { a: [1, -1] } },
      { devices: { 'Not an id': [1, 1] } },
      { log: [[9, 2]], devices: 5 },
    ])
      expect(normalizeAttempts({ ...old, ...broken })).toEqual(old);
    expect(normalizeAttempts({ attempts: 1 })).toBeUndefined();
    expect(normalizeAttempts(null)).toBeUndefined();
  });
});

it('keeps the counts when progress is saved, loaded and merged', () => {
  const write = (at: number, mistakes: number, device: string) =>
    recordAttempt(
      emptyProgress(),
      { char: '好', mode: 'copybook', grade: 2, mistakes, at },
      device,
    );
  const merged = mergeProgress(write(10, 1, 'a'), write(20, 3, 'b'));
  expect(merged.chars['好']).toEqual({
    best: 2,
    attempts: 2,
    mistakes: 4,
    lastAt: 20,
    devices: { a: [1, 1], b: [1, 3] },
  });
  expect(normalizeProgress(JSON.parse(JSON.stringify(merged)))).toEqual(merged);
});
