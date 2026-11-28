import { collectVocabulary } from '@/data/collectVocabulary.ts';
import { COURSE_LESSONS } from '@/data/courseContent.ts';
import { HSK1_LEVEL, toneless } from '@/data/hsk.ts';
import { storyGlosses } from '@/data/storyGlosses.ts';

const byWord = collectVocabulary(COURSE_LESSONS, [
  ...HSK1_LEVEL.words,
  ...storyGlosses,
]);

export const vocabularyEntry = (word: string) => byWord.get(word);
export const vocabulary = [...byWord.values()].sort((a, b) =>
  toneless(a.py).localeCompare(toneless(b.py)),
);
