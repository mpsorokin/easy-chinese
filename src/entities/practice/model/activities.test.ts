import { describe, expect, it } from 'vitest';
import {
  activitiesOf,
  applyRemoved,
  removeActivities,
  type Activity,
} from '@/entities/practice/model/activities.ts';
import { withoutDays } from '@/entities/practice/model/daily.ts';
import { mergeProgress } from '@/entities/practice/model/mergeProgress.ts';
import {
  emptyProgress,
  normalizeProgress,
  PRACTICE_TRIES,
  type Progress,
} from '@/entities/practice/model/progress.ts';
import {
  logActivity,
  recordAttempt,
  recordJourney,
  recordLesson,
  recordMistakesTry,
  recordPractice,
} from '@/entities/practice/model/progressUpdates.ts';
import { DAY_MS } from '@/entities/practice/model/srs.ts';

const NOW = new Date(2026, 11, 23, 12).getTime();
const KEY = '3:zh-en:1';
const result = (right: number) => ({ right, total: 10, seconds: 60 });

const classRound = (p: Progress, stars: number, at: number) =>
  logActivity(recordPractice(p, 'class', KEY, stars, result(stars), at), at, {
    answers: 10,
  });
const written = (p: Progress, char: string, grade: 1 | 2 | 3, at: number) =>
  logActivity(
    recordAttempt(p, { char, mode: 'copybook', grade, mistakes: 1, at }, 'a'),
    at,
    { chars: 1 },
  );
const ids = (p: Progress, pick: (a: Activity) => boolean = () => true) =>
  activitiesOf(p)
    .filter(pick)
    .map(({ id }) => id);
const at = (time: number) => (a: Activity) => a.at === time;

describe('the activity log', () => {
  it('lists rounds of every kind and the copybook by day, the latest first', () => {
    let p = classRound(emptyProgress(), 4, NOW - 5);
    p = recordPractice(p, 'story', 'my-day:zh-en:1', 3, result(6), NOW - 4);
    p = recordLesson(p, '1:3', 'meaning', 2, NOW - 3, 4, result(8));
    p = recordJourney(p, '1:c3:checkpoint', 3, NOW - 2, 5, result(10));
    p = recordMistakesTry(p, 'radical:yan', {
      stars: 5,
      ...result(10),
      at: NOW - 1,
    });
    p = written(written(p, '人', 1, NOW), '人', 3, NOW + 1);
    p = written(p, '大', 2, NOW + 2);
    const stored = normalizeProgress(JSON.parse(JSON.stringify(p)))!;
    expect(ids(stored)).toEqual([
      'copybook:2026-12-23',
      `exercise:radical:yan:mistakes@${NOW - 1}`,
      `exercise:1:c3:checkpoint@${NOW - 2}`,
      `exercise:1:3:meaning@${NOW - 3}`,
      `story:my-day:zh-en:1@${NOW - 4}`,
      `class:${KEY}@${NOW - 5}`,
    ]);
    expect(activitiesOf(stored)[0]).toMatchObject({
      chars: [
        { char: '人', times: 2, best: 3, mistakes: 2 },
        { char: '大', times: 1, best: 2, mistakes: 1 },
      ],
    });
  });

  it('shows a day only the calendar knows about', () => {
    const p = logActivity(emptyProgress(), NOW, { answers: 7 });
    expect(activitiesOf(p)).toMatchObject([
      { kind: 'day', id: 'day:2026-12-23', answers: 7 },
    ]);
  });
});

describe('removing activities', () => {
  it('works the best score out again from the rounds left', () => {
    let p = classRound(emptyProgress(), 3, NOW - 2);
    p = classRound(p, 5, NOW - 1);
    p = removeActivities(p, ids(p, at(NOW - 1)), NOW);
    expect(p.classPractice).toEqual({ [KEY]: 3 });
    expect(activitiesOf(p)).toHaveLength(1);

    p = removeActivities(p, ids(p), NOW);
    expect(p.classPractice).toBeUndefined();
    expect(p.lastClassPractice).toBeUndefined();
    expect(activitiesOf(p)).toEqual([]);
    expect(p.history).toBeUndefined();
    expect(p.daily).toBeUndefined();
  });

  it('keeps a best result made before the rounds were kept, an equal one too', () => {
    let p: Progress = {
      ...emptyProgress(),
      storyPractice: { 'my-day:zh-en:1': 5 },
      lessons: { '1:3': { meaning: { best: 3, at: 1 } } },
      chars: { 人: { best: 3, attempts: 4, mistakes: 0, lastAt: 1 } },
    };
    p = recordPractice(p, 'story', 'my-day:zh-en:1', 5, result(10), NOW);
    p = recordLesson(p, '1:3', 'meaning', 3, NOW, 5, result(10));
    p = written(p, '人', 3, NOW);
    p = removeActivities(p, ids(p), NOW);
    expect(p.storyPractice).toEqual({ 'my-day:zh-en:1': 5 });
    expect(p.lessons['1:3']?.meaning).toMatchObject({ best: 3, stars: 5 });
    expect(p.chars['人']?.best).toBe(3);
  });

  it('settles lessons, journey steps and characters', () => {
    let p = recordLesson(
      emptyProgress(),
      '1:3',
      'meaning',
      1,
      NOW - 9,
      2,
      result(4),
    );
    p = recordLesson(p, '1:3', 'meaning', 3, NOW - 8, 5, result(10));
    p = recordJourney(p, '1:c3p1:practice', 2, NOW - 7, 4, result(8));
    p = written(p, '人', 2, NOW - DAY_MS);
    p = written(written(p, '人', 3, NOW), '大', 3, NOW);
    p = removeActivities(
      p,
      [
        `exercise:1:3:meaning@${NOW - 8}`,
        `exercise:1:c3p1:practice@${NOW - 7}`,
        'copybook:2026-12-23',
      ],
      NOW,
    );
    expect(p.lessons['1:3']?.meaning).toEqual({
      best: 1,
      stars: 2,
      at: NOW - 9,
    });
    expect(p.journey).toBeUndefined();
    expect(p.chars['人']).toMatchObject({ best: 2, lastAt: NOW - DAY_MS });
    expect(p.chars['大']).toBeUndefined();
  });

  it('lets the same day be written again', () => {
    let p = written(emptyProgress(), '人', 3, NOW);
    p = removeActivities(p, ids(p), NOW + 1);
    p = applyRemoved(written(p, '人', 2, NOW + 2));
    expect(p.chars['人']?.best).toBe(2);
    expect(activitiesOf(p)).toHaveLength(1);
  });

  it('takes the emptied days out of the streak', () => {
    let p = emptyProgress();
    for (const ago of [3, 2, 1, 0]) p = classRound(p, 4, NOW - ago * DAY_MS);
    expect(p.daily).toEqual({ day: '2026-12-23', streak: 4 });
    p = removeActivities(p, ids(p, at(NOW - 2 * DAY_MS)), NOW);
    expect(p.daily).toEqual({ day: '2026-12-23', streak: 2 });
    expect(Object.keys(p.history!)).not.toContain('2026-12-21');
  });

  it('is not undone by another device or an old backup, from either side', () => {
    let old = classRound(emptyProgress(), 3, NOW - DAY_MS);
    old = written(classRound(old, 5, NOW), '人', 3, NOW);
    const here = removeActivities(
      old,
      ids(old, ({ day }) => day === '2026-12-23'),
      NOW + 1,
    );
    for (const merged of [mergeProgress(here, old), mergeProgress(old, here)]) {
      expect(merged.classPractice).toEqual({ [KEY]: 3 });
      expect(merged.chars).toEqual({});
      expect(merged.daily).toEqual({ day: '2026-12-22', streak: 1 });
      expect(ids(merged)).toEqual([`class:${KEY}@${NOW - DAY_MS}`]);
      expect(mergeProgress(merged, old)).toEqual(merged);
    }
  });

  it('keeps what two devices did apart: removals of both, a new round of one', () => {
    let both = classRound(emptyProgress(), 5, NOW - 3);
    both = classRound(both, 4, NOW - 2);
    both = classRound(both, 1, NOW - 1);
    const a = removeActivities(both, [`class:${KEY}@${NOW - 3}`], NOW);
    const b = classRound(
      removeActivities(both, [`class:${KEY}@${NOW - 2}`], NOW),
      2,
      NOW + 5,
    );
    expect(mergeProgress(a, b).classPractice).toEqual({ [KEY]: 2 });
    expect(mergeProgress(b, a).classPractice).toEqual({ [KEY]: 2 });
  });
});

it('keeps the best round when there are too many', () => {
  let p = classRound(emptyProgress(), 5, NOW);
  for (let i = 1; i <= PRACTICE_TRIES + 3; i++) p = classRound(p, 2, NOW + i);
  const tries = p.classPracticeStats![KEY]!.tries;
  expect(tries).toHaveLength(PRACTICE_TRIES);
  expect(tries[0]).toMatchObject({ stars: 5, at: NOW });
});

it('cuts days out of a streak', () => {
  const daily = { day: '2026-12-02', streak: 4 }; // from 29 November
  expect(withoutDays(daily, [])).toEqual(daily);
  expect(withoutDays(daily, ['2026-11-01'])).toEqual(daily);
  expect(withoutDays(daily, ['2026-12-02'])).toEqual({
    day: '2026-12-01',
    streak: 3,
  });
  expect(withoutDays(daily, ['2026-12-02', '2026-11-30'])).toEqual({
    day: '2026-12-01',
    streak: 1,
  });
  expect(
    withoutDays({ day: '2026-12-02', streak: 1 }, ['2026-12-02']),
  ).toBeUndefined();
});
