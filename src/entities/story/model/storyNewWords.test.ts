import { expect, it } from 'vitest';
import {
  readingStories,
  storyChapters,
  STORY_PART_MAX,
} from './readingStories.ts';
import { loadStoryLines } from './storyLines.ts';
import { vocabularyEntry } from '@/entities/vocabulary/model/vocabulary.ts';

const longTexts = readingStories.filter(({ chapters }) => chapters);
const stories = readingStories.filter(({ chapters }) => !chapters);

it('gives every story new words from its own text, each once, with a gloss', async () => {
  for (const story of stories) {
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

it('divides every long text into chapters without a gap', () => {
  expect(longTexts.length).toBeGreaterThan(0);
  for (const story of longTexts) {
    let line = 0;
    for (const chapter of storyChapters(story)) {
      expect(chapter.firstLine, chapter.id).toBe(line);
      line += chapter.lineCount;
    }
    expect(line, story.id).toBe(story.lineCount);
  }
});

it('gives every topic of a long text words of its own, told apart by their glosses', () => {
  for (const { id, topics = [], newWords } of longTexts) {
    expect(newWords, id).toBeUndefined();
    const words = topics.flatMap((topic) =>
      topic.words.map((word) =>
        typeof word === 'string' ? { w: word, en: undefined } : word,
      ),
    );
    expect(new Set(words.map(({ w }) => w)).size, id).toBe(words.length);
    const glosses = words.map(({ w, en }) => en ?? vocabularyEntry(w)?.en);
    expect(glosses, id).not.toContain(undefined);
    expect(new Set(glosses).size, id).toBe(words.length);
  }
});
