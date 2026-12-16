import { expect, it } from 'vitest';
import {
  markItemReviewed,
  normalizeMistakes,
  pendingEntries,
  pendingItems,
  radicalMistakeSource,
  recordMistake,
} from '@/entities/practice/model/mistakes.ts';
import type { Question } from '@/entities/exercise/model/types.ts';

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

const yanSource = (exercise: string) =>
  `${radicalMistakeSource('yan')}:${exercise}`;

it('keeps a radical character in the pile once while it waits', () => {
  let mistakes = recordMistake(
    undefined,
    question,
    'a:0',
    yanSource('meaning'),
    'wrong',
    1,
  );
  mistakes = recordMistake(
    mistakes,
    question,
    'b:3',
    yanSource('listen'),
    'skipped',
    2,
  );
  expect(Object.keys(mistakes!)).toEqual(['a:0']);

  // Once worked through, a new miss puts it back.
  mistakes = markItemReviewed(mistakes, radicalMistakeSource('yan'), '说', 3);
  mistakes = recordMistake(
    mistakes,
    question,
    'c:1',
    yanSource('toChar'),
    'wrong',
    4,
  );
  expect(Object.keys(mistakes!)).toEqual(['a:0', 'c:1']);
  expect(pendingItems(mistakes, radicalMistakeSource('yan'))).toEqual(['说']);
});

it('still keeps every class mistake of a word', () => {
  let mistakes = recordMistake(
    undefined,
    question,
    'a:0',
    'class:1:zh-en:1',
    'wrong',
    1,
  );
  mistakes = recordMistake(
    mistakes,
    question,
    'b:0',
    'class:1:zh-en:1',
    'wrong',
    2,
  );
  expect(Object.keys(mistakes!)).toEqual(['a:0', 'b:0']);
});

it('lists the pending items once, the longest waiting first, and closes all of an item', () => {
  const entry = (item: string, at: number, source = yanSource('meaning')) => ({
    source,
    item,
    reason: 'wrong' as const,
    format: 'meaning' as const,
    question: { ...question, item },
    at,
  });
  const scope = radicalMistakeSource('yan');
  const mistakes = {
    'a:0': entry('话', 5),
    'a:1': entry('说', 7),
    'b:0': entry('说', 3),
    'c:0': entry('请', 1, `${radicalMistakeSource('shui')}:meaning`),
  };
  expect(pendingItems(mistakes, scope)).toEqual(['说', '话']);

  const closed = markItemReviewed(mistakes, scope, '说', 9);
  expect(closed?.['a:1']?.reviewedAt).toBe(9);
  expect(closed?.['b:0']?.reviewedAt).toBe(9);
  expect(closed?.['a:0']?.reviewedAt).toBeUndefined();
  expect(pendingItems(closed, scope)).toEqual(['话']);
  expect(markItemReviewed(closed, scope, '说', 10)).toBe(closed);
});

it('lists only the pending items that are still entries of the lesson', () => {
  let mistakes = recordMistake(
    undefined,
    { ...question, prompt: '话', item: '话' },
    'a:0',
    yanSource('meaning'),
    'wrong',
    1,
  );
  mistakes = recordMistake(
    mistakes,
    question,
    'b:0',
    yanSource('meaning'),
    'wrong',
    2,
  );
  mistakes = recordMistake(
    mistakes,
    { ...question, prompt: '谁', item: '谁' },
    'c:0',
    yanSource('meaning'),
    'wrong',
    3,
  );
  const entries = [{ c: '说' }, { c: '话' }];
  expect(
    pendingEntries(mistakes, radicalMistakeSource('yan'), entries),
  ).toEqual([{ c: '话' }, { c: '说' }]);
});
