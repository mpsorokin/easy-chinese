// The copybook of a class: the words of a part in lesson order, each new character written
// four times, then each word of several characters twice (see WriteQuestion's modes).
import {
  wordSyllables,
  wordWriteQuestion,
  type WriteQuestion,
} from '@/entities/practice/@x/class-lesson.ts';
import {
  extraEntry,
  hskEntry,
  type HskWord,
} from '@/entities/hanzi/@x/class-lesson.ts';

const HAN = /^\p{Script=Han}$/u;

// What a character of `word` is called: the word itself when it has one character, else
// the lesson's or the HSK list's entry, else its syllable in the word and the word's gloss.
function characterEntry(
  c: string,
  index: number,
  word: HskWord,
  own: ReadonlyMap<string, HskWord>,
): HskWord {
  if ([...word.w].length === 1) return word;
  const entry = own.get(c) ?? hskEntry(c) ?? extraEntry(c);
  if (entry) return { w: c, py: entry.py, en: entry.en };
  return {
    w: c,
    py: wordSyllables(word)?.[index] ?? word.py,
    en: `${word.w}: ${word.en}`,
  };
}

export function classWritingQuestions(
  words: readonly HskWord[],
  // All the lesson's words: a character that is a word of its own keeps that gloss.
  lessonWords: readonly HskWord[] = words,
): WriteQuestion[] {
  const own = new Map(lessonWords.map((word) => [word.w, word]));
  const written = new Set<string>();
  return words.flatMap((word) => {
    const chars = [...word.w];
    const characters = chars.flatMap((c, index): WriteQuestion[] => {
      if (!HAN.test(c) || written.has(c)) return [];
      written.add(c);
      return [
        {
          ...wordWriteQuestion(characterEntry(c, index, word, own)),
          mode: 'class-character',
        },
      ];
    });
    return chars.length > 1
      ? [...characters, { ...wordWriteQuestion(word), mode: 'class-word' }]
      : characters;
  });
}
