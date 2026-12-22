import type { ReadingStory } from '@/entities/story/model/storyTypes.ts';
import { STORY_SOURCES } from '@/entities/story/model/storyContent.ts';
import {
  readingStoryCardsPath,
  readingStoryMistakesPath,
  readingStoryPath,
  readingStoryPracticePath,
  readingStoryTextPath,
  type CLASS_PRONUNCIATION,
  type ReadingFolderId,
  type TranslationDirection,
} from '@/shared/config/index.ts';

export type {
  ReadingLine,
  ReadingStory,
} from '@/entities/story/model/storyTypes.ts';

export const readingStories: readonly ReadingStory[] = STORY_SOURCES.map(
  (story) => ({
    ...story,
    lines: story.lines.map(({ segmented, ...line }) => ({
      ...line,
      zh: segmented.replaceAll('|', ''),
      tokens: segmented.split('|'),
    })),
  }),
);

export function storiesForLesson(lesson: number): readonly ReadingStory[] {
  return readingStories.filter(
    ({ lessons }) => lessons && lesson >= lessons[0] && lesson <= lessons[1],
  );
}

export function storyFolder(story: ReadingStory): ReadingFolderId {
  return story.folder ?? 'hsk-0';
}

export function storiesInFolder(
  folder: ReadingFolderId,
): readonly ReadingStory[] {
  return readingStories.filter((story) => storyFolder(story) === folder);
}

// The story's page inside its HSK folder, e.g. '/reading/hsk-0/my-new-friend'.
export function storyPath(story: ReadingStory, lesson?: number): string {
  return readingStoryPath(storyFolder(story), story.id, lesson);
}

export const storyTextPath = (story: ReadingStory, lesson?: number) =>
  readingStoryTextPath(storyFolder(story), story.id, lesson);

export const storyPracticePath = (
  story: ReadingStory,
  direction: TranslationDirection | typeof CLASS_PRONUNCIATION,
  part?: number,
) => readingStoryPracticePath(storyFolder(story), story.id, direction, part);

export const storyCardsPath = (story: ReadingStory, part?: number) =>
  readingStoryCardsPath(storyFolder(story), story.id, part);

export const storyMistakesPath = (story: ReadingStory) =>
  readingStoryMistakesPath(storyFolder(story), story.id);

export const readingStory = (id: string | undefined) =>
  readingStories.find((story) => story.id === id);

// A story's new words are practised in rounds of at most this many words.
export const STORY_PART_MAX = 15;
