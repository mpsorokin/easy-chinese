import { expect, it } from 'vitest';
import {
  normalizeMistakes,
  radicalMistakeSource,
  recordMistake,
} from '@/entities/practice/model/mistakes.ts';
import type { Question } from '@/entities/practice/model/types.ts';

const question: Question = {
  kind: 'choice',
  prompt: '说',
  item: '说',
  options: ['to speak', 'word', 'language', 'to ask'],
  answer: 0,
  reveal: '说 · shuō — to speak',
};

it('keeps the mistakes of radical quizzes', () => {
  const source = `${radicalMistakeSource('yan')}:meaning`;
  const mistakes = recordMistake(
    undefined,
    question,
    '1-2:0',
    source,
    'wrong',
    5,
  );
  expect(mistakes?.['1-2:0']?.source).toBe(source);
  expect(normalizeMistakes(mistakes)).toEqual(mistakes);
  expect(
    normalizeMistakes({ '1-2:0': { ...mistakes!['1-2:0'], source: 'x:1' } }),
  ).toEqual({});
});
