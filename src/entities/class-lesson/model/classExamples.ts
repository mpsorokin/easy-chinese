// The example sentences on the back of a class word's flashcard (data/classSentences.ts).
import { classSentences } from '@/entities/class-lesson/data/classSentences.ts';
import { classLessons } from '@/entities/class-lesson/model/classLessons.ts';
import { classTranslationWords } from '@/entities/class-lesson/model/classTranslation.ts';
import {
  exampleOf,
  parseSentence,
  type ClassExample,
  type ClassSentence,
} from '@/entities/class-lesson/model/sentence.ts';

// How many sentences a word has to draw its card's from.
export const EXAMPLES_PER_WORD = 8;

function readSentences() {
  const taught = new Map<string, number>();
  for (const lesson of classLessons)
    for (const { w } of classTranslationWords(lesson))
      if (!taught.has(w)) taught.set(w, lesson.id);
  return {
    taught,
    sentences: classSentences.trim().split('\n').map(parseSentence),
  };
}

// Parsed on first use: only the flashcards need them.
let cached: ReturnType<typeof readSentences> | undefined;

const read = () => (cached ??= readSentences());

export const parsedClassSentences = (): readonly ClassSentence[] =>
  read().sentences;

// The EXAMPLES_PER_WORD best sentences with the word: first those where it stands by itself
// (看电影 before 看书 for 看), then those with the lowest `rank`, in the given order.
export function pickExamples(
  sentences: readonly ClassSentence[],
  word: string,
  rank: (sentence: ClassSentence) => number = () => 0,
): ClassExample[] {
  const inside = ({ words }: ClassSentence) =>
    !words.some(({ w, part }) => w === word && !part);
  return sentences
    .filter(({ words }) => words.some(({ w }) => w === word))
    .sort((a, b) => Number(inside(a)) - Number(inside(b)) || rank(a) - rank(b))
    .slice(0, EXAMPLES_PER_WORD)
    .map((sentence) => exampleOf(sentence, word));
}

// A class word's examples: those with the fewest words not taught by `lesson` first.
export function classExamples(word: string, lesson: number): ClassExample[] {
  const { sentences, taught } = read();
  return pickExamples(
    sentences,
    word,
    ({ words }) =>
      words.filter(({ w }) => (taught.get(w) ?? Infinity) > lesson).length,
  );
}
