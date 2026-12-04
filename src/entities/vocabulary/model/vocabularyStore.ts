import { useSyncExternalStore } from 'react';
import { createStore } from '@/shared/lib/index.ts';

export const wordStatuses = ['new', 'learning', 'known'] as const;
export type WordStatus = (typeof wordStatuses)[number];
export type WordStatuses = Partial<Record<string, WordStatus>>;

// Words missing from the current vocabulary are kept: a gloss that is renamed or removed and
// later restored gets its status back. Pages only show words they look up in `vocabulary`.
// This module does not import the catalogue itself, so a page that only reads statuses
// (Home) does not load every lesson and story with it.
function normalize(raw: unknown): WordStatuses {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw).filter(
      ([, status]) => status === 'learning' || status === 'known',
    ),
  );
}

const statuses = createStore<{ vocabulary: WordStatuses }>('hanzi:').key(
  'vocabulary',
  normalize,
);

export const useWordStatuses = () =>
  useSyncExternalStore(statuses.subscribe, statuses.get);

export function setWordStatus(word: string, status: WordStatus) {
  statuses.update((all) => {
    const next = { ...all };
    if (status === 'new') delete next[word];
    else next[word] = status;
    return next;
  });
}
