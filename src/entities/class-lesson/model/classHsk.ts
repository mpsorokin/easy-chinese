import {
  HSK1_LEVEL,
  HSK2_WORDS,
  HSK3_WORDS,
} from '@/entities/hanzi/@x/class-lesson.ts';
import {
  classLessons,
  type ClassLesson,
} from '@/entities/class-lesson/model/classLessons.ts';

const BOLD_HAN = /^\*\*(\p{Script=Han}+)\*\*$/u;

// Every word of a lesson's vocabulary tables (bold characters of the hanzi column), once.
export function classVocabularyWords(lesson: ClassLesson): string[] {
  const words = new Set<string>();
  for (const section of lesson.sections) {
    if (section.kind !== 'vocabulary') continue;
    for (const block of section.blocks) {
      if (block.type !== 'table') continue;
      const hanzi = block.table.columns.indexOf('hanzi');
      if (hanzi < 0) continue;
      for (const row of block.table.rows) {
        const word = BOLD_HAN.exec(row[hanzi] ?? '')?.[1];
        if (word) words.add(word);
      }
    }
  }
  return [...words];
}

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
