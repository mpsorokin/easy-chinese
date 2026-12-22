import { describe, expect, it } from 'vitest';
import {
  emptyProgress,
  normalizeProgress,
  recordPractice,
  recordMistake,
  type Sessions,
} from '@/entities/practice/index.ts';
import { type ChoiceQuestion } from '@/entities/exercise/index.ts';
import { placeClassJourney } from './classJourney.ts';

const question: ChoiceQuestion = {
  kind: 'choice',
  prompt: '人',
  item: '人',
  options: ['person', 'a', 'b', 'c'],
  answer: 0,
  reveal: 'person',
};
const round = (at: number) => ({
  questions: [question, question],
  answers: [{ right: true, reveal: 'person' }],
  at,
});
const empty: Sessions = { quiz: {}, story: {} };
const start = placeClassJourney(emptyProgress(), empty);

describe('My Classes journey', () => {
  it('ignores HSK reviews, stories and obsolete class sessions', () => {
    const progress = { ...emptyProgress(), srs: { 好: { box: 1, due: 1 } } };
    const { next } = placeClassJourney(progress, {
      story: {},
      quiz: {
        '1:review': round(4),
        'story:example:zh-en:1': round(3),
        'class:999:write:1': round(2),
      },
    });
    expect(next).toEqual(start.next);
    expect(next?.href).toBe('/my-classes/1/practice/zh-en?from=journey');
  });

  it('resumes the most recent class part, even on a repeat', () => {
    const part = start.regions
      .flatMap((region) => region.steps)
      .find((step) => step.part === 'II')!;
    const progress = recordPractice(emptyProgress(), 'class', part.key, 5);
    const { next, done } = placeClassJourney(progress, {
      story: {},
      quiz: {
        'class:1:zh-en:1': round(1),
        ['class:' + part.key]: round(2),
        '1:review': round(3),
      },
    });
    expect(done).toBe(1);
    expect(next?.href).toBe(
      '/my-classes/' +
        part.lesson +
        '/practice/' +
        part.mode +
        '/2?from=journey',
    );
    expect(next?.partial).toMatchObject({ done: 1, total: 2 });
  });

  it('keeps the active lesson across reloads, counts best scores and advances at four stars', () => {
    const [first, second] = start.regions[1]!.steps;
    if (!first || !second) throw new Error('Expected two steps in lesson 2');
    let progress = recordPractice(emptyProgress(), 'class', first.key, 3);
    expect(placeClassJourney(progress, empty).next?.key).toBe(first.key);
    progress = recordPractice(progress, 'class', first.key, 4);
    progress = recordPractice(progress, 'class', first.key, 2);
    progress = recordPractice(progress, 'story', 'example:zh-en:1', 5);
    const restored = normalizeProgress(JSON.parse(JSON.stringify(progress)))!;
    const journey = placeClassJourney(restored, empty);
    expect(journey.done).toBe(1);
    expect(journey.next?.key).toBe(second.key);
  });

  it('continues part II before returning to gaps in part I, including on an older save', () => {
    const steps = start.regions.flatMap((region) => region.steps);
    const index = steps.findIndex((step) => step.part === 'II');
    const key = steps[index]!.key;
    const progress = recordPractice(emptyProgress(), 'class', key, 5);
    for (const state of [
      progress,
      { ...emptyProgress(), classPractice: progress.classPractice },
    ]) {
      expect(placeClassJourney(state, empty).next?.key).toBe(
        steps[index + 1]!.key,
      );
    }
  });

  it('resumes only a live class mistake review', () => {
    const mistakes = recordMistake(
      undefined,
      question,
      'abc:1',
      'class:1:zh-en:1',
      'wrong',
      1,
    );
    const review = { ...question, reviewId: 'abc:1' };
    const sessions = {
      story: {},
      quiz: {
        'mistakes:1:mixed': { ...round(2), questions: [question, review] },
      },
    };
    const progress = { ...emptyProgress(), mistakes };
    expect(placeClassJourney(progress, sessions).next?.href).toBe(
      '/my-classes/1/practice/mistakes/mixed?from=journey',
    );
    progress.mistakes = recordMistake(
      mistakes,
      review,
      'abc:2',
      undefined,
      'right',
      3,
    );
    expect(placeClassJourney(progress, sessions).next).toEqual(start.next);
  });

  it('is done without writing, offers it last and turns gold into platinum', () => {
    const steps = start.regions.flatMap((region) => region.steps);
    const main = steps.filter((step) => step.mode !== 'write');
    const writing = steps.filter((step) => step.mode === 'write');
    const place = (keys: { key: string }[]) =>
      placeClassJourney(
        {
          ...emptyProgress(),
          classPractice: Object.fromEntries(keys.map((s) => [s.key, 4])),
        },
        empty,
      );
    const first = start.regions[0]!;
    const lessonMain = main.filter((s) => s.lesson === first.lesson.id);
    const one = place(lessonMain);
    expect(one.regions[0]?.medal).toBe('gold');
    expect(one.next?.lesson).toBe(start.regions[1]!.lesson.id);

    const gold = place(main);
    expect(gold.done).toBe(gold.total);
    expect(gold.regions.every((r) => r.medal === 'gold')).toBe(true);
    expect(writing.map((s) => s.key)).toContain(gold.next?.key);

    const all = place([...main, ...writing]);
    expect(all.regions.every((r) => r.medal === 'platinum')).toBe(true);
  });

  it('finishes without redirecting to HSK when every step is passed', () => {
    const classPractice = Object.fromEntries(
      start.regions.flatMap((region) =>
        region.steps.map((step) => [step.key, 4]),
      ),
    );
    const journey = placeClassJourney(
      { ...emptyProgress(), classPractice },
      empty,
    );
    expect(journey.done).toBe(start.total);
    expect(journey.next).toBeUndefined();
  });
});
