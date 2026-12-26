// Types of the reading stories and of their source data (src/entities/story/data).
import type { ReadingFolderId } from '@/shared/config/index.ts';

export type ReadingLine = {
  zh: string;
  tokens: readonly string[];
  pinyin: string;
  en: string;
  spoken?: string;
};

// A chapter of a long text: the next `lineCount` lines of it, with a title of their own.
export type ReadingChapter = {
  titleZh: string;
  titleEn: string;
  titlePinyin: string;
  lineCount: number;
};

// The words of a long text practised together, however many: a word has its dictionary
// gloss unless the topic uses it in another sense.
export type ReadingTopic = {
  title: string;
  words: readonly (string | { w: string; en: string })[];
};

// What the lists and the rounds need of a story. Its text is loaded apart (storyLines.ts).
export type ReadingStory = {
  id: string;
  titleZh: string;
  titleEn: string;
  titlePinyin: string;
  lessons?: readonly [first: number, last: number];
  level?: string;
  // The reading folder the story belongs to; HSK-0 when left out.
  folder?: ReadingFolderId;
  // The story's words to practise, picked by hand (a word may be new in several stories).
  newWords?: readonly string[];
  // A long text is read chapter by chapter, and its words are practised by topic instead of
  // `newWords`.
  chapters?: readonly ReadingChapter[];
  topics?: readonly ReadingTopic[];
  // How many lines its text has, known without loading it.
  lineCount: number;
};

// A line of data/<id>.lines.ts: the Chinese with its words split by "|".
export type StoryLineSource = Omit<ReadingLine, 'zh' | 'tokens'> & {
  segmented: string;
};
