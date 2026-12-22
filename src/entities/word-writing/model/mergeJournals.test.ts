import { expect, it } from 'vitest';
import {
  mergeJournals,
  type WordWritingAttempt,
} from '@/entities/word-writing/model/wordWriting.ts';

const attempt = (
  startedAt: number,
  extra: Partial<WordWritingAttempt> = {},
): WordWritingAttempt => ({
  id: 1,
  mode: 'standard',
  startedAt,
  rounds: [],
  passes: [{ mistakes: [0], assisted: false, completedAt: startedAt + 1 }],
  current: { mistakes: [], assisted: false },
  ...extra,
});
const journal = (...attempts: WordWritingAttempt[]) => ({
  word: '人',
  attempts,
});

it('takes every attempt once, the further one, in time order', () => {
  const done = attempt(1, { completedAt: 9, grade: 3 });
  const merged = mergeJournals(
    journal(attempt(1), attempt(5, { id: 2 })),
    journal(done, attempt(3, { id: 2, completedAt: 4 })),
  );
  expect(merged.attempts.map((a) => [a.id, a.startedAt])).toEqual([
    [1, 1],
    [2, 3],
    [3, 5],
  ]);
  expect(merged.attempts[0]).toEqual(done);
});

it('leaves one unfinished attempt per mode, and is stable when repeated', () => {
  const file = journal(attempt(2), attempt(3, { id: 2, mode: 'reading' }));
  const merged = mergeJournals(journal(attempt(6)), file);
  const active = merged.attempts.filter((a) => a.abandonedAt === undefined);
  expect(active.map((a) => [a.mode, a.startedAt])).toEqual([
    ['reading', 3],
    ['standard', 6],
  ]);
  expect(mergeJournals(merged, file)).toEqual(merged);
});
