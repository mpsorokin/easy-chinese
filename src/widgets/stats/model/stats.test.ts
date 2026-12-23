import { describe, expect, it } from 'vitest';
import { DAY_MS } from '@/entities/practice/model/srs.ts';
import {
  emptyProgress,
  normalizeProgress,
  type Progress,
} from '@/entities/practice/model/progress.ts';
import {
  logActivity,
  recordAttempt,
} from '@/entities/practice/model/progressUpdates.ts';
import {
  bestStreak,
  charStats,
  practiceAccuracy,
  wordPractice,
  wordStats,
} from '@/widgets/stats/model/stats.ts';

const at = (y: number, m: number, d: number) =>
  new Date(y, m - 1, d, 12).getTime();
const NOW = at(2026, 11, 25); // a Wednesday

function written(
  p: Progress,
  char: string,
  grade: 1 | 2 | 3,
  mistakes = 0,
  when = NOW,
) {
  return recordAttempt(
    p,
    { char, mode: 'copybook', grade, mistakes, at: when },
    'a',
  );
}

describe('day history', () => {
  it('adds characters and answers to the day', () => {
    let p = logActivity(emptyProgress(), NOW, { chars: 1 });
    p = logActivity(p, NOW + 1000, { answers: 2 });
    expect(p.history).toEqual({
      '2026-11-25': { chars: 1, answers: 2 },
    });
  });

  it('drops days older than a year', () => {
    let p = logActivity(emptyProgress(), NOW - 400 * DAY_MS);
    p = logActivity(p, NOW);
    expect(Object.keys(p.history!)).toEqual(['2026-11-25']);
  });

  it('survives storage and drops invalid entries', () => {
    const p = normalizeProgress({
      version: 2,
      chars: {},
      lessons: {},
      history: {
        '2026-11-25': { chars: -1, answers: 'x' },
        yesterday: { chars: 1 },
      },
    });
    expect(p?.history).toEqual({
      '2026-11-25': { chars: 0, answers: 0 },
    });
  });
});

describe('word practice', () => {
  it('counts a word as written once every character is, with the lowest grade', () => {
    let p = written(emptyProgress(), '朋', 3);
    expect(wordPractice(p, '朋友').written).toBeUndefined();
    p = written(p, '友', 2);
    expect(wordPractice(p, '朋友').written).toBe(2);
  });

  it('reads the quiz box of the word itself', () => {
    const p = { ...emptyProgress(), srs: { 朋友: { box: 4, due: 0 } } };
    expect(wordPractice(p, '朋友').box).toBe(4);
    expect(wordPractice(p, '朋').box).toBeUndefined();
  });

  it('sums statuses, written and remembered words', () => {
    let p = written(emptyProgress(), '人', 3);
    p = { ...p, srs: { 人: { box: 3, due: 0 }, 大: { box: 2, due: 0 } } };
    const words = [
      { w: '人', py: 'rén', en: 'person' },
      { w: '大', py: 'dà', en: 'big' },
      { w: '小', py: 'xiǎo', en: 'small' },
    ];
    expect(wordStats(p, { 人: 'known', 大: 'learning' }, words)).toEqual({
      total: 3,
      known: 1,
      learning: 1,
      fresh: 1,
      written: 1,
      remembered: 1,
    });
  });
});

describe('characters', () => {
  const p = [
    ['人', 3, 0, NOW - 3000],
    ['大', 1, 4, NOW - 2000],
    ['小', 2, 1, NOW - 1000],
    ['中', 1, 9, NOW - 4000],
  ].reduce(
    (acc, [c, g, m, w]) =>
      written(acc, c as string, g as 1 | 2 | 3, m as number, w as number),
    emptyProgress(),
  );

  it('counts written and three-star characters and level coverage', () => {
    expect(charStats(p, ['人', '大', '口'])).toEqual({
      written: 4,
      mastered: 1,
      levelWritten: 2,
      levelTotal: 3,
    });
  });
});

describe('best streak', () => {
  const day = { chars: 0, answers: 1 };
  const p: Progress = {
    ...emptyProgress(),
    history: {
      '2026-11-29': day,
      '2026-11-30': day,
      '2026-12-01': day,
      '2026-12-07': day,
      '2026-12-08': day,
    },
  };

  it('finds the longest run of days, across a month end', () => {
    expect(bestStreak(p)).toBe(3);
    expect(bestStreak(emptyProgress())).toBe(0);
  });

  it('keeps a stored streak longer than the history', () => {
    const daily = { day: '2026-12-08', streak: 400 };
    expect(bestStreak({ ...p, daily })).toBe(400);
  });
});

it('counts the right answers of the class rounds, repeated mistakes aside', () => {
  expect(practiceAccuracy(emptyProgress())).toBeUndefined();
  const round = (right: number) => ({ right, total: 10, stars: 3, at: NOW });
  const p: Progress = {
    ...emptyProgress(),
    classPracticeStats: {
      '1:zh-en:1': { tries: [round(5), round(9)] },
      '1:mistakes:1': { tries: [round(1)] },
    },
  };
  expect(practiceAccuracy(p)).toBeCloseTo(0.7);
});
