import type {
  ReadingChapter,
  ReadingStory,
} from '@/entities/story/model/storyTypes.ts';
import { readingStories } from '@/entities/story/model/storyContent.ts';
import {
  readingStoryCardsPath,
  readingStoryChapterPath,
  readingStoryGrammarPath,
  readingStoryMistakesPath,
  readingStoryPath,
  readingStoryPracticePath,
  readingStoryTextPath,
  type PracticeMode,
  type ReadingFolderId,
} from '@/shared/config/index.ts';
import { pad } from '@/shared/lib/index.ts';

export type {
  GrammarExample,
  GrammarRule,
  ReadingLine,
  ReadingStory,
  ReadingTopic,
  StoryGrammar,
} from '@/entities/story/model/storyTypes.ts';

export { readingStories };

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

export const storyChapterPath = (story: ReadingStory, chapter: number) =>
  readingStoryChapterPath(storyFolder(story), story.id, chapter);

export const storyGrammarPath = (story: ReadingStory, rule: string) =>
  readingStoryGrammarPath(storyFolder(story), story.id, rule);

export const storyPracticePath = (
  story: ReadingStory,
  direction: PracticeMode,
  part?: number,
) => readingStoryPracticePath(storyFolder(story), story.id, direction, part);

export const storyCardsPath = (story: ReadingStory, part?: number) =>
  readingStoryCardsPath(storyFolder(story), story.id, part);

export const storyMistakesPath = (story: ReadingStory) =>
  readingStoryMistakesPath(storyFolder(story), story.id);

export const readingStory = (id: string | undefined) =>
  readingStories.find((story) => story.id === id);

// `id` names the chapter's recording and cover: "<story id>-01".
export type StoryChapter = ReadingChapter & {
  id: string;
  number: number; // from 1
  firstLine: number; // the index of its first line in the text
};

// The chapters of a long text, in order; none for an ordinary story.
export function storyChapters(story: ReadingStory): StoryChapter[] {
  let firstLine = 0;
  return (story.chapters ?? []).map((chapter, index) => {
    const number = index + 1;
    const placed = {
      ...chapter,
      id: `${story.id}-${pad(number)}`,
      number,
      firstLine,
    };
    firstLine += chapter.lineCount;
    return placed;
  });
}

// A story's new words are practised in rounds of at most this many words.
export const STORY_PART_MAX = 15;
