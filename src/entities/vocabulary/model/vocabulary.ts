import { collectVocabulary } from '@/entities/course/model/collectVocabulary.ts';
import { COURSE_LESSONS } from '@/entities/course/model/courseContent.ts';
import { HSK1_LEVEL, toneless } from '@/entities/hanzi/model/hsk.ts';
import { storyGlosses } from '@/entities/story/model/storyGlosses.ts';

const byWord = collectVocabulary(COURSE_LESSONS, [
  ...HSK1_LEVEL.words,
  ...storyGlosses,
]);

export const vocabularyEntry = (word: string) => byWord.get(word);
export const vocabulary = [...byWord.values()].sort((a, b) =>
  toneless(a.py).localeCompare(toneless(b.py)),
);
