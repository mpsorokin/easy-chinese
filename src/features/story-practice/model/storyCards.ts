// The flashcards of a story: its new words with three example sentences each.
import {
  exampleOf,
  parseSentence,
  type ClassExample,
} from '@/entities/class-lesson/index.ts';
import type { HskWord } from '@/shared/content/index.ts';
import { storySentences } from '@/features/story-practice/model/storySentences.ts';

const EXAMPLES_PER_WORD = 3;

// A story gets its flashcards only when every new word has its sentences.
export const hasStoryCards = (words: readonly HskWord[]): boolean =>
  words.length > 0 &&
  words.every(({ w }) => storySentences[w]?.length === EXAMPLES_PER_WORD);

export const storyExamples = (word: string): ClassExample[] =>
  (storySentences[word] ?? []).map((line) =>
    exampleOf(parseSentence(line), word),
  );
