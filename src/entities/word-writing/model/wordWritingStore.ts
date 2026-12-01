// The "Write the word" journal of every word, stored under `hanzi:wordWriting` and shared
// by every reader of the tab (see sharedValue).
import { useSyncExternalStore } from 'react';
import {
  openWriting,
  updateWriting,
  WORD_WRITING_MODES,
  type WordWritingAttempt,
  type WordWritingJournal,
  type WordWritingMode,
  type WritingAction,
  type WritingPosition,
} from '@/entities/word-writing/model/wordWriting.ts';
import { createStore, sharedValue } from '@/shared/lib/index.ts';

export type WordWritingJournals = Partial<Record<string, WordWritingJournal>>;

const isObj = (x: unknown): x is Record<string, unknown> =>
  x !== null && typeof x === 'object' && !Array.isArray(x);
const isCount = (x: unknown) => Number.isInteger(x) && (x as number) >= 0;
const isCounts = (x: unknown): x is number[] =>
  Array.isArray(x) && x.every(isCount);
const isTime = (x: unknown) => x === undefined || typeof x === 'number';

function isAttempt(x: unknown): x is WordWritingAttempt {
  if (!isObj(x) || !isCount(x.id) || typeof x.startedAt !== 'number')
    return false;
  if (!WORD_WRITING_MODES.includes(x.mode as WordWritingMode)) return false;
  if (!Array.isArray(x.rounds) || !x.rounds.every((r) => typeof r === 'string'))
    return false;
  if (!isObj(x.current) || !isCounts(x.current.mistakes)) return false;
  if (!isTime(x.completedAt) || !isTime(x.abandonedAt)) return false;
  if (x.grade !== undefined && x.grade !== 1 && x.grade !== 2 && x.grade !== 3)
    return false;
  return (
    Array.isArray(x.passes) &&
    x.passes.every(
      (pass) =>
        isObj(pass) &&
        isCounts(pass.mistakes) &&
        typeof pass.assisted === 'boolean' &&
        typeof pass.completedAt === 'number',
    )
  );
}

// A journal with a broken attempt is dropped whole: its positions would not line up.
function normalize(raw: unknown): WordWritingJournals {
  if (!isObj(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw).filter(
      ([word, journal]) =>
        isObj(journal) &&
        journal.word === word &&
        Array.isArray(journal.attempts) &&
        journal.attempts.every(isAttempt),
    ),
  ) as WordWritingJournals;
}

const journals = sharedValue(
  createStore<{ wordWriting: WordWritingJournals }>('hanzi:'),
  'wordWriting',
  normalize,
);

export const useWordWritingJournals = () =>
  useSyncExternalStore(journals.subscribe, journals.get);

export const wordWritingJournals = journals.get;

// Applies `change` to a copy of the word's journal and stores it if anything changed.
function changeWord<T>(
  word: string,
  change: (journal: WordWritingJournal) => T,
): T {
  const all = journals.get();
  const before = all[word];
  const draft: WordWritingJournal = before
    ? structuredClone(before)
    : { word, attempts: [] };
  const result = change(draft);
  const empty = !before && draft.attempts.length === 0;
  if (!empty && JSON.stringify(draft) !== JSON.stringify(before))
    journals.set({ ...all, [word]: draft });
  return result;
}

// Starts a new series of `word`, abandoning the unfinished one.
export const restartWordWriting = (
  word: string,
  round: string | undefined,
  mode: WordWritingMode,
) =>
  changeWord(word, (journal) => {
    openWriting(journal, round, Date.now(), true, mode);
  });

// Stores the shown attempt (see shownWriting) and records `action` at `position` in it.
// Undefined when the position is stale, e.g. another tab restarted the series.
export const saveWordWriting = (
  word: string,
  round: string | undefined,
  mode: WordWritingMode,
  position: WritingPosition,
  action: WritingAction,
) =>
  changeWord(word, (journal) => {
    const now = Date.now();
    openWriting(journal, round, now, false, mode);
    return updateWriting(journal, position, now, action);
  });

// Tests only.
export function _resetWordWritingStore() {
  journals.reset();
}
