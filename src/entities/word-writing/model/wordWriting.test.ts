import { expect, it } from 'vitest';
import {
  activeWriting,
  bestWritingGrade,
  openWriting,
  updateWriting,
  writingStatus,
  writingSummary,
} from '@/entities/word-writing/model/wordWriting.ts';
import type { WordWritingJournal } from '@/entities/word-writing/model/wordWriting.ts';

const word = '你好';

function writePass(
  journal: WordWritingJournal,
  id: number,
  pass: number,
  now: number,
) {
  updateWriting(journal, { id, pass, character: 0 }, now, { mistakes: 0 });
  return updateWriting(journal, { id, pass, character: 1 }, now, {
    mistakes: 0,
  });
}

it('resumes an unfinished word across entry points, including the next character', () => {
  const journal: WordWritingJournal = { word, attempts: [] };
  const { id } = openWriting(journal, 'lesson-round:0', 1, false);
  updateWriting(journal, { id, pass: 0, character: 0 }, 2, { mistakes: 0 });
  expect(writingStatus(journal)).toBe('new');
  updateWriting(journal, { id, pass: 0, character: 1 }, 3, { mistakes: 0 });
  expect(writingStatus(journal)).toBe('known');
  writePass(journal, id, 1, 4);
  writePass(journal, id, 2, 5);
  const reopened = structuredClone(journal);
  const resumed = openWriting(reopened, undefined, 6, false);
  expect(resumed.id).toBe(id);
  expect(resumed.passes).toHaveLength(3);
  expect(resumed.current.mistakes).toHaveLength(0);
  updateWriting(reopened, { id, pass: 3, character: 0 }, 7, { mistakes: 2 });
  expect(
    openWriting(reopened, 'another-round:0', 8, false).current.mistakes,
  ).toEqual([2]);
});

it('starts a fresh series, preserves ratings, and rejects a late callback from an old series', () => {
  const journal: WordWritingJournal = { word, attempts: [] };
  const previous = openWriting(journal, 'lesson-round:0', 1, false);
  for (let pass = 0; pass < 8; pass++)
    writePass(journal, previous.id, pass, 2 + pass);
  expect(previous).toMatchObject({ completedAt: 9, grade: 3 });
  expect(openWriting(journal, 'lesson-round:0', 10, false)).toBe(previous);
  const unfinished = openWriting(journal, 'new-round:0', 11, false);
  writePass(journal, unfinished.id, 0, 12);
  const fresh = openWriting(journal, undefined, 13, true);
  expect(fresh.passes).toHaveLength(0);
  expect(unfinished.abandonedAt).toBe(13);
  expect(
    updateWriting(journal, { id: unfinished.id, pass: 1, character: 0 }, 14, {
      mistakes: 0,
    }),
  ).toBeUndefined();
  expect(openWriting(journal, 'new-round:0', 15, false)).toBe(fresh);
  expect(journal.attempts[0]?.grade).toBe(3);
  expect(writingStatus(journal)).toBe('learned');
});

it('keeps known status when restarting an unfinished series and caps an assisted result at two stars', () => {
  const journal: WordWritingJournal = { word, attempts: [] };
  const first = openWriting(journal, undefined, 1, false);
  writePass(journal, first.id, 0, 2);
  const attempt = openWriting(journal, undefined, 3, true);
  expect(writingStatus(journal)).toBe('known');
  for (let pass = 0; pass < 8; pass++) {
    if (pass === 4)
      updateWriting(
        journal,
        { id: attempt.id, pass, character: 0 },
        4 + pass,
        'show',
      );
    writePass(journal, attempt.id, pass, 4 + pass);
  }
  expect(activeWriting(journal)).toBeUndefined();
  expect(attempt.grade).toBe(2);
  expect(writingStatus(journal)).toBe('known');
});

it('finishes four single-character repetitions independently of the original eight-pass attempt', () => {
  const journal: WordWritingJournal = { word: '\u4e00', attempts: [] };
  const standard = openWriting(journal, undefined, 1, false);
  const reading = openWriting(journal, undefined, 2, false, 'reading');
  for (let pass = 0; pass < 4; pass++) {
    updateWriting(journal, { id: reading.id, pass, character: 0 }, 3 + pass, {
      mistakes: 0,
    });
  }
  expect(reading).toMatchObject({ completedAt: 6 });
  expect(reading.grade).toBeUndefined();
  expect(writingStatus(journal)).toBe('known');
  expect(openWriting(journal, undefined, 7, false)).toBe(standard);
  expect(standard.passes).toHaveLength(0);
  expect(openWriting(journal, undefined, 7, false, 'reading')).toBe(reading);
});

it('drops restarts with nothing written and keeps the best grade past the history limit', () => {
  const journal: WordWritingJournal = { word, attempts: [] };
  const graded = openWriting(journal, undefined, 1, false);
  for (let pass = 0; pass < 8; pass++) writePass(journal, graded.id, pass, 2);
  for (let n = 0; n < 40; n++) {
    const attempt = openWriting(journal, `round:${n}`, 10 + n, true);
    if (n % 2) writePass(journal, attempt.id, 0, 10 + n);
  }
  const past = journal.attempts.filter(
    (attempt) => attempt.abandonedAt !== undefined,
  );
  expect(past.every((attempt) => attempt.passes.length > 0)).toBe(true);
  expect(journal.attempts.length).toBeLessThanOrEqual(32);
  expect(journal.attempts).toContain(graded);
  expect(bestWritingGrade(journal)).toBe(3);
});

it('remembers only the latest quiz rounds of an attempt', () => {
  const journal: WordWritingJournal = { word, attempts: [] };
  for (let n = 0; n < 15; n++) openWriting(journal, `round:${n}`, n, false);
  expect(activeWriting(journal)?.rounds).toEqual(
    Array.from({ length: 10 }, (_, i) => `round:${i + 5}`),
  );
});

it('summarises known, learned and completed series', () => {
  const learned: WordWritingJournal = { word, attempts: [] };
  const { id } = openWriting(learned, undefined, 1, false);
  for (let pass = 0; pass < 8; pass++) writePass(learned, id, pass, 2);
  const known: WordWritingJournal = { word, attempts: [] };
  writePass(known, openWriting(known, undefined, 1, false).id, 0, 2);
  const untouched: WordWritingJournal = { word, attempts: [] };
  openWriting(untouched, undefined, 1, false);
  expect(writingSummary([learned, known, untouched])).toEqual({
    known: 1,
    learned: 1,
    completed: 1,
  });
  expect(bestWritingGrade(known)).toBeUndefined();
});

it('grades the short class series without counting it for the word', () => {
  const journal: WordWritingJournal = { word, attempts: [] };
  const words = openWriting(journal, 'class:1', 1, false, 'class-word');
  writePass(journal, words.id, 0, 2);
  writePass(journal, words.id, 1, 2);
  for (const pass of [2, 3]) {
    updateWriting(journal, { id: words.id, pass, character: 0 }, 3, {
      mistakes: 1,
    });
    updateWriting(journal, { id: words.id, pass, character: 1 }, 3, {
      mistakes: 0,
    });
  }
  expect(words).toMatchObject({ completedAt: 3, grade: 1 });

  const clean = openWriting(journal, 'class:2', 4, false, 'class-word');
  for (let pass = 0; pass < 4; pass++) writePass(journal, clean.id, pass, 6);
  expect(clean).toMatchObject({ completedAt: 6, grade: 3 });
  expect(bestWritingGrade(journal)).toBeUndefined();
  expect(writingStatus(journal)).toBe('known');

  const chars: WordWritingJournal = { word: '你', attempts: [] };
  const series = openWriting(chars, 'class:3', 1, false, 'class-character');
  for (let pass = 0; pass < 4; pass++)
    updateWriting(chars, { id: series.id, pass, character: 0 }, 2 + pass, {
      mistakes: pass === 3 ? 2 : 0,
    });
  expect(series).toMatchObject({ completedAt: 5, grade: 2 });
});
