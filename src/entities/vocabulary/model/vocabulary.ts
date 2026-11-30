import { collectVocabulary } from '@/entities/course/@x/vocabulary.ts';
import { COURSE_LESSONS } from '@/entities/course/@x/vocabulary.ts';
import { HSK1_LEVEL, toneless } from '@/entities/hanzi/@x/vocabulary.ts';
import { storyGlosses } from '@/entities/story/@x/vocabulary.ts';

const byWord = collectVocabulary(COURSE_LESSONS, [
  ...HSK1_LEVEL.words,
  ...storyGlosses,
]);

export const vocabularyEntry = (word: string) => byWord.get(word);
export const vocabulary = [...byWord.values()].sort((a, b) =>
  toneless(a.py).localeCompare(toneless(b.py)),
);
