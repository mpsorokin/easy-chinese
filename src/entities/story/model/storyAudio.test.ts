import { readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { readingStories, storyChapters } from '@/entities/story/index.ts';
import {
  loadSentenceStarts,
  sentenceAt,
  storyAudio,
} from '@/entities/story/model/storyAudio.ts';

// Everything that can have a recording: the stories and the chapters of the long texts.
const texts = readingStories.flatMap((story) =>
  story.chapters ? storyChapters(story) : [story],
);

it('has a story for every recording', () => {
  const files = readdirSync('story-audio').filter((f) => f.endsWith('.ogg'));
  const recorded = texts.filter(({ id }) => storyAudio(id));
  expect(files.sort()).toEqual(recorded.map(({ id }) => `${id}.ogg`).sort());
});

it('knows when every sentence of a recording starts', async () => {
  for (const { id, lineCount } of texts) {
    const starts = await loadSentenceStarts(id);
    expect.soft(starts?.length, id).toBe(storyAudio(id) && lineCount);
    expect
      .soft(starts, id)
      .toEqual(starts && [...new Set(starts)].sort((a, b) => a - b));
  }
});

it('finds the sentence read at a moment, a little before it is heard', () => {
  const at = (time: number) => sentenceAt([0, 4, 7], time);
  expect([0, 3.5, 3.8, 4, 6, 7, 60].map(at)).toEqual([0, 0, 1, 1, 1, 2, 2]);
});
