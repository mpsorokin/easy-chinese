import { describe, expect, it } from 'vitest';
import { mergeDaily } from '@/entities/practice/model/daily.ts';
import { mergeProgress } from '@/entities/practice/model/mergeProgress.ts';
import { emptyProgress } from '@/entities/practice/model/progress.ts';
import { mergeSessions } from '@/entities/practice/model/sessionStore.ts';
import { DAY_MS, mergeSrs } from '@/entities/practice/model/srs.ts';

const daily = (day: string, streak: number) => ({ day, streak });

describe('mergeDaily', () => {
  it('counts the same day once', () => {
    expect(mergeDaily(daily('2026-12-22', 3), daily('2026-12-22', 5))).toEqual(
      daily('2026-12-22', 5),
    );
  });

  it('joins a streak that went on at another device, across a month', () => {
    const old = daily('2026-11-30', 10);
    // Practised here on 1 and 2 December: the days follow on from the backup.
    const here = daily('2026-12-02', 2);
    expect(mergeDaily(here, old)).toEqual(daily('2026-12-02', 12));
    expect(mergeDaily(old, here)).toEqual(daily('2026-12-02', 12));
  });

  it('gives three devices one streak in any order, from the calendar', () => {
    const history = { '2026-12-02': {}, '2026-12-03': {}, '2026-12-04': {} };
    const [a, b, c] = Object.keys(history).map((day) => daily(day, 1));
    for (const [x, y, z] of [
      [a!, b!, c!],
      [c!, a!, b!],
      [b!, c!, a!],
    ] as const)
      expect(mergeDaily(mergeDaily(x, y, history), z, history)).toEqual(
        daily('2026-12-04', 3),
      );
  });

  it('keeps the later streak after a missed day', () => {
    expect(mergeDaily(daily('2026-12-20', 1), daily('2026-12-18', 40))).toEqual(
      daily('2026-12-20', 1),
    );
  });
});

it('keeps the review entry answered last', () => {
  const now = 100 * DAY_MS;
  const learned = { box: 5, due: now + 30 * DAY_MS }; // answered now
  const older = { box: 1, due: now }; // answered a day ago
  const missed = { box: 0, due: now + 1 }; // missed just after
  expect(mergeSrs(older, learned)).toBe(learned);
  expect(mergeSrs(learned, older)).toBe(learned);
  expect(mergeSrs(learned, missed)).toBe(missed);
  const again = { box: 0, due: now }; // the same moment as `learned`
  expect(mergeSrs(learned, again)).toBe(again);
  expect(mergeSrs(again, learned)).toBe(again);
});

it('keeps the best results without adding attempts up', () => {
  const here = {
    ...emptyProgress(),
    chars: { 人: { best: 1 as const, attempts: 5, mistakes: 4, lastAt: 9 } },
    lessons: { '1:3': { meaning: { best: 3 as const, at: 1 } } },
    lastClassPractice: '1:zh-en:1',
    classPractice: { '1:zh-en:1': 2 },
    history: { '2026-12-20': { chars: 0, answers: 9 } },
  };
  const file = {
    ...emptyProgress(),
    chars: { 人: { best: 3 as const, attempts: 2, mistakes: 0, lastAt: 7 } },
    lessons: {
      '1:3': {
        meaning: { best: 1 as const, at: 4, stars: 2 },
        pinyin: { best: 2 as const, at: 2 },
      },
    },
    lastClassPractice: '2:zh-en:1',
    classPractice: { '1:zh-en:1': 1, '2:zh-en:1': 5 },
    history: { '2026-12-20': { chars: 2, answers: 1 } },
  };
  const merged = mergeProgress(here, file);
  expect(merged).toEqual({
    version: 2,
    chars: { 人: { best: 3, attempts: 5, mistakes: 4, lastAt: 9 } },
    lessons: {
      '1:3': {
        meaning: { best: 3, at: 4, stars: 2 },
        pinyin: { best: 2, at: 2 },
      },
    },
    lastClassPractice: '1:zh-en:1',
    classPractice: { '1:zh-en:1': 2, '2:zh-en:1': 5 },
    history: { '2026-12-20': { chars: 2, answers: 9 } },
  });
  expect(mergeProgress(merged, file)).toEqual(merged);
});

it('keeps the later of two unfinished stories', () => {
  const at = (step: number, time: number) => ({ step, total: 9, at: time });
  expect(
    mergeSessions(
      { quiz: {}, story: { a: at(2, 10), b: at(3, 20) } },
      { quiz: {}, story: { a: at(5, 11), b: at(8, 19) } },
    ).story,
  ).toEqual({ a: at(5, 11), b: at(3, 20) });
});
