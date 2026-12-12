import { readingStories } from '@/entities/story/index.ts';
import {
  vocabularyEntry,
  type WordStatuses,
} from '@/entities/vocabulary/index.ts';

// The distinct dictionary words of each story; stories are static, so this runs once.
const storyWords = new Map(
  readingStories.map((story) => [
    story.id,
    [...new Set(story.lines.flatMap((line) => line.tokens))].filter((token) =>
      vocabularyEntry(token),
    ),
  ]),
);

// How much of a story's vocabulary is known: the share of its dictionary words marked
// known (a whole percent) and the number of words not marked at all.
export function storyCoverage(id: string, statuses: WordStatuses) {
  const words = storyWords.get(id) ?? [];
  const known = words.filter((word) => statuses[word] === 'known').length;
  return {
    knownPercent: words.length ? Math.round((100 * known) / words.length) : 0,
    fresh: words.filter((word) => !statuses[word]).length,
  };
}
