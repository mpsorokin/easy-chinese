import type { ReadingStory } from '@/entities/story/model/storyTypes.ts';
import { STORY_SOURCES } from '@/entities/story/model/storyContent.ts';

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
