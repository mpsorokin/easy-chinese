import { expect, it } from 'vitest';
import {
  doneItems,
  legacyClassMistakes,
  markItemReviewed,
  mergeMistakes,
  missedTimes,
  mistakesByArea,
  normalizeMistakes,
  pendingEntries,
  pendingItems,
  recordMistake,
} from '@/entities/practice/model/mistakes.ts';

it('keeps one entry per word of a class, a story or a radical, whatever the exercise', () => {
  let mistakes = recordMistake(undefined, 'class:5:zh-en:1', '做', 1);
  const once = mistakes;
  mistakes = recordMistake(mistakes, 'class:5:write:2', '做', 2);
  expect(mistakes).toBe(once);
  mistakes = recordMistake(mistakes, 'story:my-new-friend:zh-en:2', '做', 3);
  mistakes = recordMistake(mistakes, 'radical:yan:meaning', '说', 4);
  expect(mistakes).toEqual({
    'class:5:做': { at: 1 },
    'story:my-new-friend:做': { at: 3 },
    'radical:yan:说': { at: 4 },
  });
  expect(normalizeMistakes(mistakes)).toEqual(mistakes);
  // Neither a course round nor something that is not a word has a list.
  expect(recordMistake(mistakes, '1:3', '做', 5)).toBe(mistakes);
  expect(recordMistake(mistakes, 'class:5', 'to do', 5)).toBe(mistakes);
});

it('takes a word off once worked through, and puts it back on a new miss', () => {
  let mistakes = recordMistake(undefined, 'class:5', '做', 5);
  mistakes = markItemReviewed(mistakes, 'class:5', '做', 9);
  expect(pendingItems(mistakes, 'class:5')).toEqual([]);
  expect(doneItems(mistakes, 'class:5')).toEqual(['做']);
  expect(markItemReviewed(mistakes, 'class:5', '做', 10)).toBe(mistakes);
  // Even when the clock went back in between.
  mistakes = recordMistake(mistakes, 'class:5', '做', 7);
  expect(mistakes).toEqual({ 'class:5:做': { at: 10 } });
  expect(doneItems(mistakes, 'class:5')).toEqual([]);
});

it('lists the waiting words still in the lesson, the longest waiting first', () => {
  const mistakes = {
    'class:1:好': { at: 5 },
    'class:1:人': { at: 3 },
    'class:1:谁': { at: 4 },
    'class:1:大': { at: 1, doneAt: 2 },
    'class:11:你': { at: 1 },
  };
  expect(pendingItems(mistakes, 'class:1')).toEqual(['人', '谁', '好']);
  const entries = [{ w: '好' }, { w: '人' }, { w: '大' }];
  expect(pendingEntries(mistakes, 'class:1', entries, ({ w }) => w)).toEqual([
    { w: '人' },
    { w: '好' },
  ]);
});

it('reads the keys of a list once, however many scopes ask, and those of a new list again', () => {
  let reads = 0;
  const mistakes = new Proxy(
    {
      'class:1:好': { at: 5 },
      'class:2:人': { at: 3 },
      'story:my-day:谁': { at: 4, doneAt: 6 },
    },
    {
      ownKeys: (target) => {
        reads++;
        return Reflect.ownKeys(target);
      },
    },
  );
  expect(pendingItems(mistakes, 'class:1')).toEqual(['好']);
  expect(pendingItems(mistakes, 'class:2')).toEqual(['人']);
  expect(pendingItems(mistakes, 'class:3')).toEqual([]);
  expect(doneItems(mistakes, 'story:my-day')).toEqual(['谁']);
  expect(pendingItems(mistakes)).toEqual(['人', '好']);
  expect(reads).toBe(1);

  const next = recordMistake(mistakes, 'class:1', '大', 7);
  expect(pendingItems(next, 'class:1')).toEqual(['好', '大']);
  expect(pendingItems(mistakes, 'class:1')).toEqual(['好']);
});

it('counts the waiting words of the classes, stories and radicals', () => {
  expect(
    mistakesByArea({
      'story:my-day:人': { at: 1 },
      'class:1:人': { at: 1 },
      'class:2:好': { at: 1 },
      'radical:yan:说': { at: 1, doneAt: 2 },
    }),
  ).toEqual([
    { area: 'class', count: 2 },
    { area: 'story', count: 1 },
  ]);
});

it('keeps what was missed by ear in grammar apart from the rest', () => {
  const scope = 'grammar:unit-1';
  let mistakes = recordMistake(undefined, `${scope}:words:1`, '后天', 1);
  mistakes = recordMistake(mistakes, `${scope}:words:2`, '后天@ear', 2);
  mistakes = recordMistake(mistakes, `${scope}:phrases:3`, 'phrases-1@ear', 3);
  expect(pendingItems(mistakes, scope)).toEqual([
    '后天',
    '后天@ear',
    'phrases-1@ear',
  ]);
  // Both are the same word to the vocabulary.
  expect(missedTimes(mistakes).map(({ item }) => item)).toEqual([
    '后天',
    '后天',
    'phrases-1',
  ]);
  mistakes = markItemReviewed(mistakes, scope, '后天', 4);
  expect(pendingItems(mistakes, scope)).toEqual(['后天@ear', 'phrases-1@ear']);
  // A backup is read back with the same entries, and importing it again adds none.
  expect(normalizeMistakes(mistakes)).toEqual(mistakes);
  expect(mergeMistakes(mistakes, normalizeMistakes(mistakes))).toEqual(
    mistakes,
  );
  expect(recordMistake(undefined, 'class:5', '做@ear', 1)).toBeUndefined();
});

it('merges devices the same way in any order, keeping what was done done', () => {
  const states = [
    { at: 1 },
    { at: 1, doneAt: 5 },
    { at: 6 },
    { at: 6, doneAt: 6 },
  ];
  const key = 'class:1:人';
  for (const a of states)
    for (const b of states) {
      const merged = mergeMistakes({ [key]: a }, { [key]: b });
      expect(mergeMistakes({ [key]: b }, { [key]: a })).toEqual(merged);
      expect(mergeMistakes(merged, { [key]: b })).toEqual(merged);
    }
  const merge = (a: object, b: object) =>
    mergeMistakes(
      { [key]: a as { at: number } },
      { [key]: b as { at: number } },
    )[key];
  expect(merge({ at: 1 }, { at: 1, doneAt: 5 })).toEqual({ at: 1, doneAt: 5 });
  expect(merge({ at: 6 }, { at: 1, doneAt: 5 })).toEqual({ at: 6 });
});

it('turns the older, longer entries into one per word', () => {
  const old = (
    item: string,
    source: string,
    at: number,
    reviewedAt?: number,
  ) => ({
    at,
    item,
    source,
    format: 'meaning',
    reason: 'wrong',
    question: { kind: 'choice', prompt: item },
    ...(reviewedAt !== undefined && { reviewedAt }),
  });
  expect(
    normalizeMistakes({
      'legacy:class:5:做': { ...old('做', 'class:5', 0), reason: 'legacy' },
      'legacy:class:5:大夫': { ...old('大夫', 'class:5', 0), reason: 'legacy' },
      // Missed twice, once worked through since: still waiting.
      'a:0': old('人', 'class:1:zh-en:1', 10, 20),
      'b:0': old('人', 'class:1:write:1', 15),
      // All done.
      'c:0': old('说', 'radical:yan:meaning', 3, 8),
      'c:1': old('说', 'radical:yan:listen', 4, 9),
      // Not on any list.
      'd:0': old('人', 'x:1', 1),
      'd:1': old('hello', 'class:1', 1),
      'd:2': 'broken',
      // A newer entry next to the older ones.
      'class:5:职业': { at: 7 },
      'class:5:好': { at: 7, doneAt: 6 },
      'class:5:bad': { at: 7 },
    }),
  ).toEqual({
    'class:5:做': { at: 0 },
    'class:5:大夫': { at: 0 },
    'class:1:人': { at: 21 },
    'radical:yan:说': { at: 3, doneAt: 9 },
    'class:5:职业': { at: 7 },
    'class:5:好': { at: 7 },
  });
  expect(legacyClassMistakes({ '5': ['做', 'x'], bad: ['好'] })).toEqual({
    'class:5:做': { at: 0 },
  });
});
