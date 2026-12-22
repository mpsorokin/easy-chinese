import { appStore, mergeRecords, useStoredValue } from '@/shared/lib/index.ts';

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

const statuses = appStore<{ vocabulary: WordStatuses }>().key(
  'vocabulary',
  normalizeWordStatuses,
);

export const wordStatusesValue = statuses;

// The marks of two devices; of the same word, the one further along.
export const mergeWordStatuses = (
  current: WordStatuses,
  incoming: WordStatuses,
): WordStatuses =>
  mergeRecords(current, incoming, (a, b) => (a === 'known' ? a : b));

export const useWordStatuses = () => useStoredValue(statuses);

export function setWordStatus(word: string, status: WordStatus) {
  statuses.update((all) => {
    const next = { ...all };
    if (status === 'new') delete next[word];
    else next[word] = status;
    return next;
  });
}
