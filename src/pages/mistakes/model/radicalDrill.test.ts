import { expect, it } from 'vitest';
import { yan } from '@/entities/radical/data/yan.ts';
import { seeded } from '@/shared/lib/test/rng.ts';
import { DRILL_STEPS, stepQuestion, wordQuestions } from './radicalDrill.ts';

it('asks every quiz exercise of the radical about one character, writing aside', () => {
  expect(DRILL_STEPS).toEqual(['meaning', 'toChar', 'listen', 'listenMeaning']);
  const entry = yan.chars[0]!;
  const questions = wordQuestions(entry, yan, seeded(1));
  expect(questions.map((q) => q.step)).toEqual(DRILL_STEPS);
  for (const q of questions) {
    expect(q.item).toBe(entry.c);
    expect(q.kind).toBe('choice');
  }
});

it('takes the distractors of a character question from the radical first', () => {
  const entry = yan.chars[0]!;
  const q = stepQuestion('toChar', entry, yan, seeded(2));
  if (q.kind !== 'choice') throw new Error('choice expected');
  expect(q.options[q.answer]).toBe(entry.c);
  const others = new Set(yan.chars.map(({ c }) => c));
  expect(
    q.options.filter((o) => o !== entry.c).every((o) => others.has(o)),
  ).toBe(true);
});
