// The "Write the word" journal of every word, stored under `hanzi:wordWriting` and shared
// by every reader of the tab (see storage.ts).
import {
  mergeJournals,
  openWriting,
  updateWriting,
  WORD_WRITING_MODES,
  type WordWritingAttempt,
  type WordWritingJournal,
  type WordWritingMode,
  type WritingAction,
  type WritingPosition,
} from '@/entities/word-writing/model/wordWriting.ts';
import {
  appStore,
  isCount,
  isRecord,
  mergeRecords,
  useStoredValue,
} from '@/shared/lib/index.ts';

export type WordWritingJournals = Partial<Record<string, WordWritingJournal>>;

const isCounts = (x: unknown): x is number[] =>
  Array.isArray(x) && x.every(isCount);
const isTime = (x: unknown) => x === undefined || typeof x === 'number';

function isAttempt(x: unknown): x is WordWritingAttempt {
  if (!isRecord(x) || !isCount(x.id) || typeof x.startedAt !== 'number')
    return false;
  if (!WORD_WRITING_MODES.includes(x.mode as WordWritingMode)) return false;
  if (!Array.isArray(x.rounds) || !x.rounds.every((r) => typeof r === 'string'))
    return false;
  if (!isRecord(x.current) || !isCounts(x.current.mistakes)) return false;
  if (!isTime(x.completedAt) || !isTime(x.abandonedAt)) return false;
  if (x.grade !== undefined && x.grade !== 1 && x.grade !== 2 && x.grade !== 3)
    return false;
  return (
    Array.isArray(x.passes) &&
    x.passes.every(
      (pass) =>
        isRecord(pass) &&
        isCounts(pass.mistakes) &&
        typeof pass.assisted === 'boolean' &&
        typeof pass.completedAt === 'number',
    )
  );
}

// A journal with a broken attempt is dropped whole: its positions would not line up.
export function normalizeWordWriting(raw: unknown): WordWritingJournals {
  if (!isRecord(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw).filter(
      ([word, journal]) =>
        isRecord(journal) &&
        journal.word === word &&
        Array.isArray(journal.attempts) &&
        journal.attempts.every(isAttempt),
    ),
  ) as WordWritingJournals;
}

const journals = appStore<{ wordWriting: WordWritingJournals }>().key(
  'wordWriting',
  normalizeWordWriting,
);

export const wordWritingValue = journals;

// The journals of two devices, each word's attempts together.
export const mergeWordWriting = (
  current: WordWritingJournals,
  incoming: WordWritingJournals,
): WordWritingJournals => mergeRecords(current, incoming, mergeJournals);

export const useWordWritingJournals = () => useStoredValue(journals);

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
