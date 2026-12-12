import { describe, expect, it } from 'vitest';
import { readingStories } from '@/entities/story/index.ts';
import { vocabularyEntry } from '@/entities/vocabulary/index.ts';
import { storyCoverage } from '@/pages/reading/model/storyCoverage.ts';

const story = readingStories[0]!;
const words = [...new Set(story.lines.flatMap((line) => line.tokens))].filter(
  (token) => vocabularyEntry(token),
);

describe('storyCoverage', () => {
  it('counts every word as fresh when none is marked', () => {
    expect(storyCoverage(story.id, {})).toEqual({
      knownPercent: 0,
      fresh: words.length,
    });
  });

  it('gives the known share and leaves learning words out of fresh', () => {
    const [known, learning] = words;
    const coverage = storyCoverage(story.id, {
      [known!]: 'known',
      [learning!]: 'learning',
    });
    expect(coverage).toEqual({
      knownPercent: Math.round(100 / words.length),
      fresh: words.length - 2,
    });
  });

  it('is empty for an unknown story', () => {
    expect(storyCoverage('no-such-story', {})).toEqual({
      knownPercent: 0,
      fresh: 0,
    });
  });
});
