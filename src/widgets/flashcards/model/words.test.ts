import { expect, it } from 'vitest';
import { classSentences } from '@/entities/class-lesson/data/classSentences.ts';
import { parseSentence } from '@/entities/class-lesson/index.ts';
import { RADICALS } from '@/entities/radical/index.ts';
import { vocabularyEntry } from '@/entities/vocabulary/index.ts';
import { storySentences } from '@/features/story-practice/model/storySentences.ts';
import { exampleGlosses } from '../data/exampleGlosses.ts';
import { exampleWord, sentenceParts } from './words.ts';

const cut = (tokens: string[], lookup = exampleWord) => {
  const zh = tokens.join('');
  return sentenceParts(tokens, lookup).map(({ start, length }) =>
    zh.slice(start, start + length),
  );
};

it('cuts a sentence into the longest dictionary words, never across its tokens', () => {
  expect(cut(['我喜欢喝咖啡。'])).toEqual(['我', '喜欢', '喝', '咖啡', '。']);
  expect(cut(['我', '喜', '欢'])).toEqual(['我', '喜', '欢']);
});

it('finds a card for every word of every example sentence', () => {
  const missing = new Set<string>();
  const check = (tokens: readonly string[], own?: string) => {
    const zh = tokens.join('');
    for (const { start, length, entry } of sentenceParts(tokens, (w) =>
      w === own ? { w, py: '', en: '' } : exampleWord(w),
    )) {
      const word = zh.slice(start, start + length);
      if (!entry && /\p{Script=Han}/u.test(word)) missing.add(`${word}: ${zh}`);
    }
  };
  for (const { chars } of RADICALS)
    for (const { c, examples } of chars)
      for (const { zh } of examples) check([zh], c);
  for (const line of [
    ...classSentences.trim().split('\n'),
    ...Object.values(storySentences).flat(),
  ])
    check(parseSentence(line).tokens);
  expect([...missing]).toEqual([]);
});

it('adds only words the vocabulary does not have', () => {
  expect(exampleGlosses.filter(({ w }) => vocabularyEntry(w))).toEqual([]);
});
