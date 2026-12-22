import {
  HSK1_LEVEL,
  HSK2_WORDS,
  HSK3_WORDS,
} from '@/entities/hanzi/@x/class-lesson.ts';
import {
  classLessons,
  type ClassLesson,
} from '@/entities/class-lesson/model/classLessons.ts';
import { vocabularyRows } from '@/entities/class-lesson/model/classVocabulary.ts';

// Every word of a lesson's vocabulary tables, once.
export const classVocabularyWords = (lesson: ClassLesson): string[] => [
  ...new Set(vocabularyRows(lesson).map(({ w }) => w)),
];

const HSK_WORDS = [
  { id: '1', words: HSK1_LEVEL.words.map(({ w }) => w) },
  { id: '2', words: HSK2_WORDS },
  { id: '3', words: HSK3_WORDS },
];

export type ClassHskCoverage = {
  words: number;
  levels: { id: string; found: number; total: number }[];
};

// How many words the class lessons teach, and how many of them each HSK level lists.
export function classHskCoverage(
  lessons: readonly ClassLesson[] = classLessons,
): ClassHskCoverage {
  const words = new Set(lessons.flatMap(classVocabularyWords));
  return {
    words: words.size,
    levels: HSK_WORDS.map(({ id, words: list }) => ({
      id,
      found: list.filter((word) => words.has(word)).length,
      total: list.length,
    })),
  };
}
