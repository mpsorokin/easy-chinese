import { describe, expect, it } from 'vitest';
import { DAY_MS } from '@/entities/practice/model/srs.ts';
import {
  emptyProgress,
  normalizeProgress,
  type Progress,
} from '@/entities/practice/model/progress.ts';
import {
  gainXp,
  logActivity,
  recordAttempt,
} from '@/entities/practice/model/progressUpdates.ts';
import {
  activityCalendar,
  activityLevel,
  activityTotals,
  charStats,
  historyRecords,
  mistakesByFormat,
  practiceAccuracy,
  recentChars,
  reviewForecast,
  srsBoxes,
  weakChars,
  weeklyXp,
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
  return recordAttempt(p, {
    char,
    mode: 'copybook',
    grade,
    mistakes,
    at: when,
  });
}

describe('day history', () => {
  it('adds XP, characters and answers to the day', () => {
    let p = gainXp(emptyProgress(), 3, NOW);
    p = logActivity(p, NOW, { chars: 1 });
    p = logActivity(p, NOW + 1000, { answers: 2 });
    expect(p.history).toEqual({
      '2026-11-25': { xp: 3, chars: 1, answers: 2 },
    });
  });

  it('drops days older than a year', () => {
    let p = logActivity(emptyProgress(), NOW - 400 * DAY_MS, { xp: 5 });
    p = logActivity(p, NOW, { xp: 1 });
    expect(Object.keys(p.history!)).toEqual(['2026-11-25']);
  });

  it('survives storage and drops invalid entries', () => {
    const p = normalizeProgress({
      version: 2,
      chars: {},
      lessons: {},
      history: {
        '2026-11-25': { xp: 4, chars: -1, answers: 'x' },
        yesterday: { xp: 1 },
      },
    });
    expect(p?.history).toEqual({
      '2026-11-25': { xp: 4, chars: 0, answers: 0 },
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

  it('lists the newest first and the weakest first', () => {
    expect(recentChars(p, 2).map((c) => c.char)).toEqual(['小', '大']);
    expect(weakChars(p, 5).map((c) => c.char)).toEqual(['中', '大', '小']);
  });
});

describe('activity', () => {
  const p = logActivity(
    logActivity(emptyProgress(), NOW, { xp: 40 }),
    NOW - 2 * DAY_MS,
    { xp: 5, chars: 1 },
  );

  it('lays out whole weeks from Monday up to today', () => {
    const weeks = activityCalendar(p, NOW, 2);
    expect(weeks).toHaveLength(2);
    expect(weeks[0]![0]!.day).toBe('2026-11-16');
    expect(weeks[0]).toHaveLength(7);
    expect(weeks[1]!.map((d) => d.day)).toEqual([
      '2026-11-23',
      '2026-11-24',
      '2026-11-25',
    ]);
    expect(weeks[1]![2]!.activity?.xp).toBe(40);
  });

  it('sums the days the calendar shows', () => {
    expect(activityTotals(activityCalendar(p, NOW, 2))).toEqual({
      activeDays: 2,
      xp: 45,
      chars: 1,
      answers: 0,
    });
    // This week only (Monday 23rd to today): XP from the 18th is left out.
    const thisWeek = activityCalendar(
      logActivity(p, NOW - 7 * DAY_MS, { xp: 9 }),
      NOW,
      1,
    );
    expect(activityTotals(thisWeek).xp).toBe(45);
  });

  it('shades days against the goal', () => {
    const level = (xp: number) =>
      activityLevel({ xp, chars: 0, answers: 0 }, 30);
    expect(
      [undefined, 0, 5, 20, 30, 60].map((xp) =>
        xp === undefined ? activityLevel(undefined, 30) : level(xp),
      ),
    ).toEqual([0, 0, 1, 2, 3, 4]);
  });
});

describe('memory strength', () => {
  const p: Progress = {
    ...emptyProgress(),
    srs: {
      人: { box: 0, due: NOW - DAY_MS },
      大: { box: 3, due: NOW + 2 * DAY_MS },
      你好: { box: 3, due: NOW + 20 * DAY_MS },
      谢谢: { box: 5, due: NOW + DAY_MS },
    },
  };

  it('counts characters and words in each box', () => {
    const boxes = srsBoxes(p);
    expect(boxes).toHaveLength(6);
    expect(boxes[0]).toEqual({ chars: 1, words: 0 });
    expect(boxes[3]).toEqual({ chars: 1, words: 1 });
    expect(boxes[5]).toEqual({ chars: 0, words: 1 });
  });

  it('forecasts reviews per day, overdue ones today, beyond the week left out', () => {
    expect(reviewForecast(p, NOW).map((f) => f.count)).toEqual([
      1, 1, 1, 0, 0, 0, 0,
    ]);
    expect(reviewForecast(p, NOW)[0]!.day).toBe('2026-11-25');
  });
});

describe('weekly records', () => {
  const history = {
    '2026-11-16': { xp: 40, chars: 0, answers: 0 }, // last week, Monday
    '2026-11-17': { xp: 5, chars: 0, answers: 0 },
    '2026-11-18': { xp: 5, chars: 0, answers: 0 },
    '2026-11-24': { xp: 30, chars: 0, answers: 0 }, // this week
    '2026-11-25': { xp: 10, chars: 0, answers: 0 },
  };
  const p: Progress = { ...emptyProgress(), history };

  it('sums the XP of each calendar week', () => {
    expect(weeklyXp(activityCalendar(p, NOW, 2))).toEqual([
      { start: '2026-11-16', xp: 50 },
      { start: '2026-11-23', xp: 40 },
    ]);
  });

  it('finds the best streak, goal days and the two latest weeks', () => {
    expect(historyRecords(p, NOW)).toEqual({
      bestStreak: 3,
      goalDays: 2,
      thisWeekXp: 40,
      lastWeekXp: 50,
    });
  });

  it('keeps a stored streak longer than the history', () => {
    const daily = { day: '2026-11-25', xp: 10, streak: 400 };
    expect(historyRecords({ ...p, daily }, NOW).bestStreak).toBe(400);
  });
});

describe('accuracy and mistakes', () => {
  it('has no accuracy before any round', () => {
    expect(practiceAccuracy(emptyProgress())).toEqual({
      rounds: 0,
      accuracy: undefined,
      trend: undefined,
    });
  });

  it('compares the latest rounds with the first ones', () => {
    const tries = Array.from({ length: 10 }, (_, i) => ({
      right: i < 5 ? 5 : 9,
      total: 10,
      stars: 3,
      at: NOW + i,
    }));
    const p: Progress = {
      ...emptyProgress(),
      classPracticeStats: { '1:zh-en:1': { tries } },
    };
    const result = practiceAccuracy(p);
    expect(result.rounds).toBe(10);
    expect(result.accuracy).toBeCloseTo(0.7);
    expect(result.trend).toBeCloseTo(0.4);
  });

  it('counts pending mistakes by format, the most first', () => {
    const mistake = (format: 'meaning' | 'listening', reviewedAt?: number) => ({
      source: 'class:1',
      item: '人',
      reason: 'wrong' as const,
      format,
      at: NOW,
      ...(reviewedAt ? { reviewedAt } : {}),
    });
    const p: Progress = {
      ...emptyProgress(),
      mistakes: {
        a: mistake('meaning'),
        b: mistake('listening'),
        c: mistake('listening'),
        d: mistake('listening', NOW),
      },
    };
    expect(mistakesByFormat(p)).toEqual([
      { format: 'listening', count: 2 },
      { format: 'meaning', count: 1 },
    ]);
  });
});
