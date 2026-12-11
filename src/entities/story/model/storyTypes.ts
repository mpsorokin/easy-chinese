// Types of the reading stories and of their source data (src/entities/story/data).
import type { ReadingFolderId } from '@/shared/config/index.ts';

export type ReadingLine = {
  zh: string;
  tokens: readonly string[];
  pinyin: string;
  en: string;
  spoken?: string;
};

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
  lines: readonly ReadingLine[];
};

export type StorySource = Omit<ReadingStory, 'lines'> & {
  lines: readonly (Omit<ReadingLine, 'zh' | 'tokens'> & {
    segmented: string;
  })[];
};
