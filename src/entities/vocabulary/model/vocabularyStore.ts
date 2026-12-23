import {
  appStore,
  isRecord,
  isTime,
  mergeRecords,
  useStoredValue,
} from '@/shared/lib/index.ts';

export const wordStatuses = ['new', 'learning', 'known'] as const;
export type WordStatus = (typeof wordStatuses)[number];
export type WordStatuses = Partial<Record<string, WordStatus>>;

// Words missing from the current vocabulary are kept: a gloss that is renamed or removed and
// later restored gets its status back. Pages only show words they look up in `vocabulary`.
// This module does not import the catalogue itself, so a page that only reads statuses
// (Home) does not load every lesson and story with it.
export function normalizeWordStatuses(raw: unknown): WordStatuses {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw).filter(
      ([, status]) => status === 'learning' || status === 'known',
    ),
  );
}

// When each status was last changed. A time without a status is a word set back to new;
// a status without a time was set before times were kept and counts as 0.
export type WordTimes = Record<string, number>;

export const normalizeWordTimes = (raw: unknown): WordTimes =>
  isRecord(raw)
    ? Object.fromEntries(
        Object.entries(raw).filter((entry): entry is [string, number] =>
          isTime(entry[1]),
        ),
      )
    : {};

const store = appStore<{
  vocabulary: WordStatuses;
  vocabularyTimes: WordTimes;
}>();
const statuses = store.key('vocabulary', normalizeWordStatuses);
const times = store.key('vocabularyTimes', normalizeWordTimes);

export const wordStatusesValue = statuses;
export const wordTimesValue = times;

// Both keys as one map, the way devices exchange them.
export type WordMark = { status: WordStatus; at: number };
export type WordMarks = Record<string, WordMark>;

export const toWordMarks = (
  words: WordStatuses,
  changed: WordTimes,
): WordMarks =>
  Object.fromEntries(
    [...new Set([...Object.keys(words), ...Object.keys(changed)])].map(
      (word) => [
        word,
        { status: words[word] ?? 'new', at: changed[word] ?? 0 },
      ],
    ),
  );

export const normalizeWordMarks = (raw: unknown): WordMarks =>
  isRecord(raw)
    ? Object.fromEntries(
        Object.entries(raw).flatMap(([word, mark]): [string, WordMark][] => {
          if (!isRecord(mark) || !isTime(mark.at)) return [];
          const status = wordStatuses.find((known) => known === mark.status);
          return status ? [[word, { status, at: mark.at }]] : [];
        }),
      )
    : {};

const rank = (mark: WordMark) => wordStatuses.indexOf(mark.status);

// The marks of two devices; of the same word, the one changed last, or of two changed at
// the same moment the one further along.
export const mergeWordMarks = (
  current: WordMarks,
  incoming: WordMarks,
): WordMarks =>
  mergeRecords(current, incoming, (a, b) =>
    b.at > a.at || (b.at === a.at && rank(b) > rank(a)) ? b : a,
  );

export const wordMarksValue = {
  get: (): WordMarks => toWordMarks(statuses.get(), times.get()),
  // Times go first: if the browser refuses the second write, the word keeps its old
  // status, and no change is left that other devices would never hear of.
  set(marks: WordMarks): boolean {
    const entries = Object.entries(marks);
    return (
      times.set(
        Object.fromEntries(
          entries.flatMap(([word, { at }]) => (at > 0 ? [[word, at]] : [])),
        ),
      ) &&
      statuses.set(
        Object.fromEntries(
          entries.flatMap(([word, { status }]) =>
            status === 'new' ? [] : [[word, status]],
          ),
        ),
      )
    );
  },
};

export const useWordStatuses = () => useStoredValue(statuses);

export function setWordStatus(word: string, status: WordStatus) {
  // Later than the change it replaces, even when that came from a device whose clock is ahead.
  times.update((all) => ({
    ...all,
    [word]: Math.max(Date.now(), (all[word] ?? 0) + 1),
  }));
  statuses.update((all) => {
    const next = { ...all };
    if (status === 'new') delete next[word];
    else next[word] = status;
    return next;
  });
}

// The statuses a word has earned by practice, each with the time of the practice behind it.
export type EarnedStatus = Partial<Record<'learning' | 'known', number>>;

// Moves words up to the statuses they have earned, never down: a known word stays known. One
// set by hand (it has a time) only moves for practice done after that. The time stays as it
// is, so it always means a change by hand: of the same word on two devices such a change
// still wins, and of two earned statuses the one further along (mergeWordMarks).
export function raiseWordStatuses(earned: ReadonlyMap<string, EarnedStatus>) {
  const now = statuses.get();
  const changed = times.get();
  const raised: WordStatuses = {};
  for (const [word, practice] of earned) {
    const setAt = changed[word];
    const has = (status: 'learning' | 'known') => {
      const at = practice[status];
      return at !== undefined && (setAt === undefined || at > setAt);
    };
    if (now[word] === 'known') continue;
    if (has('known')) raised[word] = 'known';
    else if (!now[word] && has('learning')) raised[word] = 'learning';
  }
  if (Object.keys(raised).length)
    statuses.update((all) => ({ ...all, ...raised }));
}
