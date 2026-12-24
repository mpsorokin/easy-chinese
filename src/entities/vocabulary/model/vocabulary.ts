import {
  collectVocabulary,
  COURSE_LESSONS,
} from '@/entities/course/@x/vocabulary.ts';
import { HSK1_LEVEL, toneless } from '@/entities/hanzi/@x/vocabulary.ts';
import { grammarGlosses } from '@/entities/grammar/@x/vocabulary.ts';
import { storyGlosses } from '@/entities/story/@x/vocabulary.ts';
import {
  classLessons,
  classTranslationWords,
} from '@/entities/class-lesson/@x/vocabulary.ts';

const byWord = collectVocabulary(COURSE_LESSONS, [
  ...classLessons.flatMap(classTranslationWords),
  ...HSK1_LEVEL.words,
  ...storyGlosses,
  ...grammarGlosses,
]);

export const vocabularyEntry = (word: string) => byWord.get(word);
export const vocabulary = [...byWord.values()].sort((a, b) =>
  toneless(a.py).localeCompare(toneless(b.py)),
);
