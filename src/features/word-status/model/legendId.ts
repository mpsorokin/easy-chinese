import type { WordStatus } from '@/entities/vocabulary/index.ts';

// The id of a WordStatusLegend entry, for aria-describedby on an underlined word.
export const wordStatusLegendId = (status: WordStatus) =>
  `story-status-${status}`;
