import { readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import { readingStories } from '@/entities/story/index.ts';
import { storyAudio } from '@/pages/reading/model/storyAudio.ts';

it('has a story for every recording', () => {
  const files = readdirSync('story-audio').filter((f) => f.endsWith('.ogg'));
  const recorded = readingStories.filter(({ id }) => storyAudio(id));
  expect(files.sort()).toEqual(recorded.map(({ id }) => `${id}.ogg`).sort());
});
