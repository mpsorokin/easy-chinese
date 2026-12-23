import { expect, it } from 'vitest';
import { COURSE_LESSONS } from '@/entities/course/model/courseContent.ts';
import { readingStories } from '@/entities/story/model/readingStories.ts';
import { loadStoryLines } from '@/entities/story/model/storyLines.ts';
import { vocabularyEntry } from '@/entities/vocabulary/model/vocabulary.ts';

const stories = await Promise.all(
  readingStories.map(async (story) => ({
    ...story,
    lines: await loadStoryLines(story.id),
  })),
);

const HAN = /\p{Script=Han}/u;

it('stories have unique URL-safe ids', () => {
  const ids = readingStories.map(({ id }) => id);
  expect(new Set(ids).size).toBe(ids.length);
  for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
});

it.each(stories)('$id has titles and complete lines', (story) => {
  expect(story.titleZh).toMatch(HAN);
  expect(story.titlePinyin).not.toMatch(HAN);
  expect(story.titleEn.trim()).not.toBe('');
  expect(story.lines.length).toBeGreaterThan(0);
  expect(story.lineCount).toBe(story.lines.length);
  for (const line of story.lines) {
    expect(line.zh).toMatch(HAN);
    expect(line.pinyin).not.toMatch(HAN);
    expect(line.en).toMatch(/[A-Za-z]/);
  }
});

it.each(readingStories.filter((story) => story.lessons))(
  '$id points at existing course lessons',
  ({ lessons }) => {
    const [first, last] = lessons!;
    const ids = COURSE_LESSONS.map(({ id }) => id);
    expect(first).toBeLessThanOrEqual(last);
    expect(ids).toContain(first);
    expect(ids).toContain(last);
  },
);

it.each(stories)('$id splits every line into its words', ({ lines }) => {
  for (const line of lines) {
    expect(line.tokens.join('')).toBe(line.zh);
    expect(line.tokens).not.toContain('');
  }
});

it.each(stories)('$id has a gloss for every Chinese word', ({ lines }) => {
  const missing = lines
    .flatMap((line) => line.tokens)
    .filter((token) => HAN.test(token) && !vocabularyEntry(token));
  expect(missing).toEqual([]);
});

it.each(stories)(
  '$id reads Latin text aloud only via `spoken`',
  ({ lines }) => {
    for (const line of lines) {
      if (/[A-Za-z]/.test(line.zh)) expect(line.spoken).toMatch(HAN);
      else expect(line.spoken).toBeUndefined();
    }
  },
);
