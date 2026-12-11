import type { ReadingStory } from '@/entities/story/model/storyTypes.ts';
import { STORY_SOURCES } from '@/entities/story/model/storyContent.ts';
import {
  readingStoryPath,
  type ReadingFolderId,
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
