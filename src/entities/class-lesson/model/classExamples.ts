// The example sentences on the back of a class word's flashcard. The sentences
// (data/classSentences.ts) are a chunk of their own: only the flashcards load them.
import { classLessons } from '@/entities/class-lesson/model/classLessons.ts';
import { classTranslationWords } from '@/entities/class-lesson/model/classTranslation.ts';
import {
  exampleOf,
  parseSentences,
  type ClassExample,
  type ClassSentence,
} from '@/entities/class-lesson/model/sentence.ts';
import { loadOnce } from '@/shared/lib/index.ts';

// How many sentences a word has to draw its card's from.
export const EXAMPLES_PER_WORD = 8;

export const loadClassSentences = loadOnce<void, readonly ClassSentence[]>(
  async () => {
    const { classSentences } =
      await import('@/entities/class-lesson/data/classSentences.ts');
    return parseSentences(classSentences);
  },
);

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

// Gives a class word's examples: those with the fewest words not taught by `lesson` first.
export const loadClassExamples = loadOnce<
  void,
  (word: string, lesson: number) => ClassExample[]
>(async () => {
  const sentences = await loadClassSentences();
  const taught = new Map<string, number>();
  for (const lesson of classLessons)
    for (const { w } of classTranslationWords(lesson))
      if (!taught.has(w)) taught.set(w, lesson.id);
  return (word, lesson) =>
    pickExamples(
      sentences,
      word,
      ({ words }) =>
        words.filter(({ w }) => (taught.get(w) ?? Infinity) > lesson).length,
    );
});
