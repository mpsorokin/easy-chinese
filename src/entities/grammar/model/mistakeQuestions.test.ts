import { describe, expect, it } from 'vitest';
import {
  checkAnswer,
  isQuestion,
  type Question,
  type TextQuestion,
} from '@/entities/exercise/index.ts';
import { mistakeOf } from '@/entities/practice/index.ts';
import { lineSentence } from './line.ts';
import { MISTAKE_STEPS, mistakeQuestion } from './mistakeQuestions.ts';
import { GRAMMAR_UNITS, unitExercises } from './units.ts';

const ask = (n: number, item: string, waiting: string[] = []) =>
  MISTAKE_STEPS.flatMap(
    (step) => mistakeQuestion(step, GRAMMAR_UNITS[n - 1]!, item, waiting) ?? [],
  );
const text = (q: Question | undefined): TextQuestion => {
  if (q?.kind !== 'text') throw new Error('not a text question');
  return q;
};

describe.each(GRAMMAR_UNITS.map((unit, i) => [unit.id, i + 1, unit] as const))(
  'the mistakes of %s',
  (_, n, unit) => {
    const words = unit.words.flatMap(({ w }) => [w, `${w}@ear`]);
    const phrases = unit.phrases.flatMap(({ id }) => [id, `${id}@ear`]);
    const exercises = unitExercises(unit);

    it('ask every item, name it and give no hint', () => {
      for (const item of [
        ...words,
        ...phrases,
        ...exercises.map((e) => e.id),
      ]) {
        const questions = ask(n, item);
        expect.soft(questions.length, item).toBeGreaterThan(0);
        for (const q of questions) {
          expect.soft(isQuestion(q), item).toBe(true);
          expect.soft(mistakeOf(q)).toBe(item);
          expect.soft(q).not.toHaveProperty('clue');
          if (q.kind !== 'text') continue;
          expect.soft(checkAnswer(q, q.answer), item).toBe('right');
          // Neither the question nor the sentence with the mistake is an answer.
          if (!q.listen)
            expect
              .soft(checkAnswer(q, q.source ?? q.prompt), `${item} ${q.prompt}`)
              .not.toBe('right');
        }
      }
    });

    it('ask a word, a phrase and an exercise with a rule more than once', () => {
      for (const item of [...words, ...phrases])
        expect
          .soft(ask(n, item).length, item)
          .toBe(item.endsWith('@ear') ? 2 : 3);
      for (const { id, rule } of exercises)
        expect.soft(ask(n, id).length, id).toBe(rule ? 2 : 1);
    });

    it('have the learner write, but not a word only to recognize', () => {
      for (const { w, core } of unit.words)
        for (const q of [...ask(n, w), ...ask(n, `${w}@ear`)])
          expect.soft(q.kind, w).toBe(core ? 'text' : 'choice');
      for (const item of phrases)
        for (const q of ask(n, item)) expect.soft(q.kind, item).toBe('text');
      for (const ex of exercises) {
        const [again, use] = ask(n, ex.id);
        if (ex.type !== 'choice') expect.soft(again?.kind, ex.id).toBe('text');
        if (use) expect.soft(use.kind, ex.id).toBe('text');
      }
    });

    it('do not tell the sentences of the boss before it', () => {
      const boss = new Set(
        unit.drills.boss
          .flat()
          .flatMap((ex) => (ex.type === 'text' ? [lineSentence(ex.zh)] : [])),
      );
      for (const { id } of exercises) {
        const use = mistakeQuestion('use', unit, id);
        if (use?.kind === 'text') expect.soft(boss).not.toContain(use.answer);
      }
    });
  },
);

describe('a mistake is asked in a harder way', () => {
  it('writes a chosen sentence, a missing word and a heard sentence', () => {
    expect(text(ask(3, 'spot-1')[0])).toMatchObject({
      prompt: 'I often drink tea.',
      answer: '我经常喝茶。',
    });
    expect(text(ask(3, 'mixed-2')[0])).toMatchObject({
      prompt: 'I take a walk every evening.',
      answer: '我每天晚上都散步。',
    });
    const heard = text(ask(3, 'mixed-7')[0]);
    expect(heard.listen).toBe(true);
    expect(checkAnswer(heard, '他下午经常在图书馆看书')).toBe('right');
  });

  it('corrects the sentence instead of choosing what is wrong', () => {
    expect(text(ask(3, 'spot-4')[0])).toMatchObject({
      source: '他打电话总是。',
      answer: '他总是打电话。',
    });
  });

  it('writes the sentence that was built from tiles, in any right order', () => {
    const q = text(ask(3, 'order-3')[0]);
    expect(checkAnswer(q, '有时候我晚上听音乐')).toBe('right');
    expect(checkAnswer(q, '我听音乐有时候')).not.toBe('right');
  });

  it('takes the other ways to say a phrase, and no digits for a time', () => {
    expect(checkAnswer(text(ask(3, 'partners-1')[0]), '看手机')).toBe('right');
    const time = text(ask(1, 'clock-1')[0]);
    expect(checkAnswer(time, '7:00')).not.toBe('right');
    expect(checkAnswer(time, '七点')).toBe('right');
  });

  it('keeps the options where the question needs them', () => {
    expect(ask(3, 'mixed-5')[0]?.kind).toBe('choice');
  });

  it('takes another exercise on the rule that is not missed itself', () => {
    const unit = GRAMMAR_UNITS[2]!;
    const same = unitExercises(unit).filter(
      ({ id, rule, type }) =>
        rule === 'all' && type === 'text' && !/^(boss|micro)-/.test(id),
    );
    const [left, ...missed] = same;
    if (left?.type !== 'text') throw new Error('not a text exercise');
    const use = mistakeQuestion(
      'use',
      unit,
      'spot-3',
      missed.map(({ id }) => id),
    );
    expect(text(use).prompt).toBe(left.prompt);
  });

  it('has nothing to ask of an item the unit no longer has', () => {
    expect(ask(1, 'gone-1')).toEqual([]);
  });
});
