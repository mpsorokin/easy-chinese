// The copybook of a class: one task per word of a part, in random order. Each task writes
// the word's characters in turn, four times with the outline fading (see WriteQuestion's
// modes).
import {
  wordWriteQuestion,
  type Rng,
  type WriteQuestion,
} from '@/entities/exercise/@x/class-lesson.ts';
import { shuffle } from '@/shared/lib/index.ts';
import type { HskWord } from '@/entities/hanzi/@x/class-lesson.ts';

export const classWritingQuestions = (
  words: readonly HskWord[],
  rng: Rng = Math.random,
): WriteQuestion[] =>
  shuffle(words, rng).map((word) => ({
    ...wordWriteQuestion(word),
    mode: [...word.w].length > 1 ? 'class-word' : 'class-character',
  }));
