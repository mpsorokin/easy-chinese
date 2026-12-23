import { expect, it } from 'vitest';
import { readingStories, STORY_PART_MAX } from './readingStories.ts';
import { loadStoryLines } from './storyLines.ts';
import { vocabularyEntry } from '@/entities/vocabulary/model/vocabulary.ts';

it('gives every story new words from its own text, each once, with a gloss', async () => {
  for (const story of readingStories) {
    const words = story.newWords ?? [];
    const lines = await loadStoryLines(story.id);
    const tokens = new Set(lines.flatMap((line) => line.tokens));
    expect(words.length, story.id).toBeGreaterThanOrEqual(10);
    expect(new Set(words).size, story.id).toBe(words.length);
    for (const word of words) {
      expect(tokens.has(word), `${story.id}: ${word}`).toBe(true);
      expect(vocabularyEntry(word), `${story.id}: ${word}`).toBeTruthy();
    }
    // A set holds 10 to STORY_PART_MAX words, so 16 to 19 would make sets of 8 or 9.
    expect(words.length <= STORY_PART_MAX || words.length >= 20, story.id).toBe(
      true,
    );
  }
});
