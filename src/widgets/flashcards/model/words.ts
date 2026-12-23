// The words of an example sentence that open their card when tapped.
import { vocabularyEntry } from '@/entities/vocabulary/index.ts';
import type { HskWord } from '@/shared/content/index.ts';
import { exampleGlosses } from '@/widgets/flashcards/data/exampleGlosses.ts';

const glosses = new Map(exampleGlosses.map((entry) => [entry.w, entry]));

export const exampleWord = (word: string): HskWord | undefined =>
  vocabularyEntry(word) ?? glosses.get(word);

const LONGEST = 5; // characters of a dictionary word looked for

export type SentencePart = {
  start: number; // index of its first character in the sentence
  length: number;
  entry?: HskWord; // none for punctuation and words without a dictionary entry
};

// Cuts a sentence, given as its `tokens` (or whole, when it is not divided into words), into
// dictionary words: in each token the longest word that starts at each character.
export function sentenceParts(
  tokens: readonly string[],
  lookup: (word: string) => HskWord | undefined = exampleWord,
): SentencePart[] {
  const parts: SentencePart[] = [];
  let offset = 0;
  for (const token of tokens) {
    for (let i = 0; i < token.length;) {
      let length = Math.min(LONGEST, token.length - i);
      while (length > 1 && !lookup(token.slice(i, i + length))) length--;
      const entry = lookup(token.slice(i, i + length));
      parts.push({ start: offset + i, length, ...(entry ? { entry } : {}) });
      i += length;
    }
    offset += token.length;
  }
  return parts;
}
