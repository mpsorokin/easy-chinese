import { describe, expect, it } from 'vitest';
import {
  emptyProgress,
  normalizeProgress,
  PRACTICE_TRIES,
  recordMistake,
  recordPractice,
  type Progress,
  type Sessions,
} from '@/entities/practice/index.ts';
import { type ChoiceQuestion } from '@/entities/exercise/index.ts';
import { placeClassJourney } from './classJourney.ts';
import { buildLessonReport } from './classReport.ts';

const question = (item: string): ChoiceQuestion => ({
  kind: 'choice',
  prompt: item,
  item,
  options: ['a', 'b', 'c', 'd'],
  answer: 0,
  reveal: 'a',
});
const empty: Sessions = { quiz: {}, story: {} };
const [first] = placeClassJourney(emptyProgress(), empty).regions;
if (!first) throw new Error('no class lessons');
const [stepA, stepB] = first.steps;
if (!stepA || !stepB) throw new Error('lesson 1 has too few steps');

const report = (p: Progress, sessions = empty, id = first.lesson.id) => {
  const built = buildLessonReport(p, sessions, id, 7);
  if (!built) throw new Error(`no lesson ${id}`);
  return built;
};

describe('lesson results report', () => {
  it('shows an untouched lesson as not started', () => {
    const lesson = report(emptyProgress());
    expect(lesson.at).toBe(7);
    expect(lesson.id).toBe(first.lesson.id);
    expect(lesson.done).toBe(0);
    expect(lesson.average).toBeUndefined();
    expect(lesson.status).toBe('notStarted');
    expect(lesson.steps.every((s) => s.status === 'notStarted')).toBe(true);
    expect(lesson.title).toBeTruthy();
    expect(lesson.words.length).toBeGreaterThan(0);
    expect(lesson.words[0]).toEqual({
      hanzi: expect.stringMatching(/^\p{Script=Han}+$/u),
      pinyin: expect.any(String),
    });
  });

  it('keeps scores, attempts and mistakes per exercise', () => {
    let p: Progress = recordPractice(
      emptyProgress(),
      'class',
      stepA.key,
      5,
      { right: 16, total: 16 },
      100,
    );
    p = recordPractice(p, 'class', stepB.key, 2, { right: 6, total: 16 }, 200);
    p = recordPractice(p, 'class', stepB.key, 3, { right: 10, total: 16 }, 300);
    const source = `class:${stepB.key}`;
    p = {
      ...p,
      mistakes: recordMistake(
        p.mistakes,
        question('你好'),
        'r1:0',
        source,
        'wrong',
        1,
      ),
    };
    p = {
      ...p,
      mistakes: recordMistake(
        p.mistakes,
        question('你好'),
        'r2:0',
        source,
        'skipped',
        2,
      ),
    };
    p = {
      ...p,
      mistakes: recordMistake(
        p.mistakes,
        question('谢谢'),
        'r2:1',
        source,
        'wrong',
        3,
      ),
    };
    // A review answered right clears 谢谢.
    p = {
      ...p,
      mistakes: recordMistake(
        p.mistakes,
        { ...question('谢谢'), reviewId: 'r2:1' },
        'x:0',
        undefined,
        'right',
        4,
      ),
    };

    const lesson = report(p);
    const [a, b] = lesson.steps;
    expect(a).toMatchObject({
      status: 'complete',
      best: 5,
      tries: [{ stars: 5, right: 16, total: 16, at: 100 }],
    });
    expect(b).toMatchObject({
      status: 'needsWork',
      best: 3,
      tries: [
        { stars: 2, right: 6, total: 16, at: 200 },
        { stars: 3, right: 10, total: 16, at: 300 },
      ],
    });
    expect(b?.mistakes).toEqual([
      {
        item: '你好',
        formats: ['meaning'],
        wrong: 1,
        skipped: 1,
        saved: 0,
        times: 2,
        pending: true,
      },
      {
        item: '谢谢',
        formats: ['meaning'],
        wrong: 1,
        skipped: 0,
        saved: 0,
        times: 1,
        pending: false,
      },
    ]);
    expect(lesson.toReview).toEqual(['你好']);
    expect(lesson.status).toBe('inProgress');
    expect(lesson.done).toBe(1);
    expect(lesson.average).toBe(4);
    expect(lesson.pending).toBe(2);
  });

  it('shows saved rounds as in progress and old mistakes as earlier', () => {
    const p: Progress = {
      ...emptyProgress(),
      mistakes: {
        [`legacy:class:${first.lesson.id}:人`]: {
          source: `class:${first.lesson.id}`,
          item: '人',
          reason: 'legacy',
          format: 'meaning',
          at: 0,
        },
      },
    };
    const lesson = report(p, {
      story: {},
      quiz: {
        [`class:${stepA.key}`]: {
          questions: [question('人'), question('大')],
          answers: [{ right: true, reveal: 'a' }],
          at: 5,
        },
      },
    });
    expect(lesson.steps[0]).toMatchObject({
      status: 'inProgress',
      partial: { done: 1, total: 2 },
    });
    expect(lesson.earlier).toMatchObject([{ item: '人', saved: 1 }]);
    expect(lesson.toReview).toEqual(['人']);
  });
});

describe('lesson report scope', () => {
  it('counts only the chosen lesson', () => {
    let p = recordPractice(emptyProgress(), 'class', stepA.key, 5, {
      right: 10,
      total: 10,
    });
    p = {
      ...p,
      mistakes: recordMistake(
        p.mistakes,
        question('你好'),
        'r1:0',
        `class:${stepA.key}`,
        'wrong',
        1,
      ),
    };
    expect(report(p)).toMatchObject({ done: 1, pending: 1, average: 5 });
    expect(report(p, empty, first.lesson.id + 1)).toMatchObject({
      done: 0,
      pending: 0,
    });
  });

  it('has no report for a lesson the journey lacks', () => {
    expect(buildLessonReport(emptyProgress(), empty, 9999)).toBeUndefined();
  });
});

describe('class practice stats', () => {
  it('keeps every attempt in order', () => {
    let p = recordPractice(
      emptyProgress(),
      'class',
      '1:zh-en:1',
      4,
      { right: 8, total: 10 },
      10,
    );
    p = recordPractice(p, 'class', '1:zh-en:1', 2, { right: 4, total: 10 }, 20);
    expect(p.classPractice?.['1:zh-en:1']).toBe(4);
    expect(p.classPracticeStats?.['1:zh-en:1']).toEqual({
      tries: [
        { stars: 4, right: 8, total: 10, at: 10 },
        { stars: 2, right: 4, total: 10, at: 20 },
      ],
    });
  });

  it('keeps only the latest tries', () => {
    let p = emptyProgress();
    for (let i = 0; i < PRACTICE_TRIES + 3; i++)
      p = recordPractice(p, 'class', '1:zh-en:1', 3, { right: 1, total: 2 }, i);
    const tries = p.classPracticeStats?.['1:zh-en:1']?.tries ?? [];
    expect(tries).toHaveLength(PRACTICE_TRIES);
    expect(tries[0]?.at).toBe(3);
  });

  it('leaves stories and calls without a result alone', () => {
    const story = recordPractice(emptyProgress(), 'story', 'a:zh-en:1', 4, {
      right: 1,
      total: 1,
    });
    expect(story.classPracticeStats).toBeUndefined();
    const plain = recordPractice(emptyProgress(), 'class', '1:zh-en:1', 4);
    expect(plain.classPracticeStats).toBeUndefined();
  });

  it('drops invalid stored stats', () => {
    const good = { stars: 3, right: 5, total: 8, at: 2, seconds: 95 };
    const early = { stars: 1, right: 1, total: 8, at: 1 };
    const p = normalizeProgress({
      version: 2,
      chars: {},
      lessons: {},
      classPracticeStats: {
        // Invalid tries are dropped (of an invalid time, only the time), the rest sorted.
        '1:zh-en:1': {
          tries: [good, { ...good, right: 9 }, { ...early, seconds: -1 }],
        },
        '1:zh-en:2': { tries: [{ ...good, stars: 6 }] },
        '1:zh-en:3': { attempts: 1 },
        'story:zh-en:1': { tries: [good] },
      },
    });
    expect(p?.classPracticeStats).toEqual({
      '1:zh-en:1': { tries: [early, good] },
    });
  });
});
