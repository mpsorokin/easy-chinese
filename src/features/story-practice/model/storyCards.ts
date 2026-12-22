// The flashcards of a story: its new words with three example sentences each.
import {
  EXAMPLES_PER_WORD,
  parseSentence,
  type ClassExample,
} from '@/entities/class-lesson/index.ts';
import type { HskWord } from '@/shared/content/index.ts';
import { storySentences } from '@/features/story-practice/model/storySentences.ts';

// A story gets its flashcards only when every new word has its sentences.
export const hasStoryCards = (words: readonly HskWord[]): boolean =>
  words.length > 0 &&
  words.every(({ w }) => storySentences[w]?.length === EXAMPLES_PER_WORD);

export const storyExamples = (word: string): ClassExample[] =>
  (storySentences[word] ?? []).map((line) => {
    const { zh, py, en, words } = parseSentence(line);
    return {
      zh,
      py,
      en,
      marks: new Set(
        words.flatMap(({ w, start }) =>
          w === word ? Array.from(w, (_, i) => start + i) : [],
        ),
      ),
    };
  });
