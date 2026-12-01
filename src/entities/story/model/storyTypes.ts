// Types of the reading stories and of their source data (src/entities/story/data).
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
  lines: readonly ReadingLine[];
};

export type StorySource = Omit<ReadingStory, 'lines'> & {
  lines: readonly (Omit<ReadingLine, 'zh' | 'tokens'> & {
    segmented: string;
  })[];
};
