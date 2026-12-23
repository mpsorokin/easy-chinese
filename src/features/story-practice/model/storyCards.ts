// The example sentences on the flashcards of a story's new words: from the stories' own
// (storySentences.ts) and then from those of the classes.
import {
  parsedClassSentences,
  parseSentence,
  pickExamples,
  type ClassExample,
  type ClassSentence,
} from '@/entities/class-lesson/index.ts';
import { storySentences } from '@/features/story-practice/model/storySentences.ts';

// Parsed on first use: only the flashcards need them.
let cached: ClassSentence[] | undefined;

export const storyExamples = (word: string): ClassExample[] =>
  pickExamples(
    (cached ??= [
      ...storySentences.trim().split('\n').map(parseSentence),
      ...parsedClassSentences(),
    ]),
    word,
  );
