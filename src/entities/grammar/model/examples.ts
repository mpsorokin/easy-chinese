import {
  linePinyin,
  lineSentence,
  lineWords,
} from '@/entities/grammar/model/line.ts';
import type { Example, GrammarUnit } from '@/entities/grammar/model/types.ts';

export type UnitExample = Example & {
  py: string;
  tokens: readonly string[];
  // Indexes of the characters of the word or phrase the example is for.
  marks: ReadonlySet<number>;
};

// The sentences of a unit with the word or phrase, for the back of its flashcard.
export function examplesOf(unit: GrammarUnit, text: string): UnitExample[] {
  const lines = [
    ...unit.words.flatMap(({ examples }) => examples),
    ...unit.phrases.flatMap(({ examples }) => examples),
    ...unit.rules.flatMap(({ examples }) => examples),
  ];
  return [
    ...new Map(lines.map((line) => [lineSentence(line.zh), line])),
  ].flatMap(([zh, line]) => {
    const start = zh.indexOf(text);
    if (start < 0) return [];
    return [
      {
        zh,
        py: linePinyin(line.zh),
        en: line.en,
        tokens: [...lineWords(line.zh).map(({ w }) => w), '。'],
        marks: new Set(
          Array.from({ length: text.length }, (_, i) => start + i),
        ),
      },
    ];
  });
}
