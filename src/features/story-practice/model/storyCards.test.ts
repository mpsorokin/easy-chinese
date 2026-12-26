import { describe, expect, it } from 'vitest';
import {
  EXAMPLES_PER_WORD,
  loadClassSentences,
  parseSentence,
} from '@/entities/class-lesson/index.ts';
import { readingStories } from '@/entities/story/index.ts';
import { loadStoryExamples } from './storyCards.ts';
import { storyPracticeWords } from './storyPractice.ts';
import { storySentences } from './storySentences.ts';

const HAN = /\p{Script=Han}/u;
const syllables = (py: string) =>
  py
    .replace(/[?.!,;:]/g, '')
    .split(' ')
    .filter(Boolean);
const hanCount = (text: string) => [...text].filter((c) => HAN.test(c)).length;

const storyExamples = await loadStoryExamples();
const classSentences = await loadClassSentences();
const lines = storySentences.trim().split('\n');
const words = new Map(
  readingStories.flatMap(storyPracticeWords).map((word) => [word.w, word]),
);

describe('the sentences of the story flashcards', () => {
  it('are complete, unique and carry one syllable per character', () => {
    const taken = new Set(classSentences.map(({ zh }) => zh));
    for (const line of lines) {
      const { zh, py, en } = parseSentence(line);
      expect(line.split('|'), zh).toHaveLength(3);
      expect(en, zh).toMatch(/^[\x20-\x7e]+[.?!]"?$/);
      expect(syllables(py), zh).toHaveLength(hanCount(zh));
      expect(taken, zh).not.toContain(zh);
      taken.add(zh);
    }
  });

  it('read the story words as the vocabulary does', () => {
    // 一 and 不 change their tone in speech; 儿 is written as a syllable of its own (这儿).
    const plain = (w: string, py: string) => {
      const joined = py
        .toLowerCase()
        .replace(/[\s'’]/g, '')
        .replace('zhèér', 'zhèr');
      return /[一不]/u.test(w)
        ? joined.normalize('NFD').replace(/\p{M}/gu, '')
        : joined;
    };
    for (const line of lines) {
      const sentence = parseSentence(line);
      const all = syllables(sentence.py);
      for (const { w, start } of sentence.words) {
        const reading = words.get(w)?.py;
        if (!reading || w.endsWith('儿')) continue;
        const from = hanCount(sentence.zh.slice(0, start));
        const spoken = all.slice(from, from + w.length).join('');
        expect
          .soft(plain(w, spoken), `${w}: ${sentence.zh}`)
          .toBeOneOf(reading.split('/').map((py) => plain(w, py)));
      }
    }
  });

  it('give every new word of every story eight examples with the word marked', () => {
    const missing: string[] = [];
    for (const w of words.keys()) {
      const examples = storyExamples(w);
      if (examples.length < EXAMPLES_PER_WORD)
        missing.push(`${w} ${examples.length}`);
      for (const { zh, marks } of examples) {
        const marked = [...marks].map((i) => zh[i]).join('');
        expect(marked.replaceAll(w, ''), `${w}: ${zh}`).toBe('');
        expect(marks.size, `${w}: ${zh}`).toBeGreaterThan(0);
      }
    }
    expect(missing).toEqual([]);
  });
});
