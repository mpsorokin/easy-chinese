// Which words My Vocabulary lists: the search matches, narrowed by practice and by status.
// Pure, so the empty-list messages can be told apart and tested without rendering.
import { wordStatuses, type WordStatus } from '@/entities/vocabulary/index.ts';

export const statusFilters = ['all', ...wordStatuses] as const;
export type StatusFilter = (typeof statusFilters)[number];
export const practiceFilters = ['any', 'written', 'unwritten'] as const;
export type PracticeFilter = (typeof practiceFilters)[number];

type Statuses = Readonly<Record<string, WordStatus | undefined>>;

// How many words have each status ('all' counts every word); a word with none is new.
export function statusCounts(
  words: readonly { w: string }[],
  statuses: Statuses,
): Record<StatusFilter, number> {
  const counts = {
    all: words.length,
    new: 0,
    learning: 0,
    known: 0,
    check1: 0,
    check2: 0,
    mastered: 0,
  };
  for (const { w } of words) counts[statuses[w] ?? 'new']++;
  return counts;
}

export function filterVocabulary<T extends { w: string }>(
  matches: readonly T[],
  {
    statuses,
    status,
    practice,
    written,
  }: {
    statuses: Statuses;
    status: StatusFilter;
    practice: PracticeFilter;
    written: (word: string) => boolean;
  },
) {
  const pool =
    practice === 'any'
      ? matches
      : matches.filter(({ w }) => written(w) === (practice === 'written'));
  const results =
    status === 'all'
      ? pool
      : pool.filter(({ w }) => (statuses[w] ?? 'new') === status);
  return {
    results,
    // Words the status filter hides (shown with "Show results").
    inOtherStatuses: pool.length > 0,
    // Search matches that the practice filter hides (shown with its reset).
    hiddenByPractice: pool.length === 0 && matches.length > 0,
  };
}
