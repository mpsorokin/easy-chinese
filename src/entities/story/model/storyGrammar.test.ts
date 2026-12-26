import { describe, expect, it } from 'vitest';
import {
  loadStoryGrammar,
  parseGrammarExample,
} from '@/entities/story/model/storyGrammar.ts';
import { readingStories } from '@/entities/story/model/readingStories.ts';
import type { StoryGrammarSource } from '@/entities/story/model/storyTypes.ts';
import { vocabularyEntry } from '@/entities/vocabulary/model/vocabulary.ts';

const EXAMPLES = 8;
const HAN = /\p{Script=Han}/u;

it('reads the words, the pinyin and the marked part of an example', () => {
  const { zh, en, words } = parseGrammarExample(
    '你 听[懂] 了 吗？|nǐ tīng dǒng le ma|Did you understand?',
  );
  expect(zh).toBe('你听懂了吗？');
  expect(en).toBe('Did you understand?');
  expect(words[1]).toEqual({
    w: '听懂',
    chars: [
      { ch: '听', py: 'tīng', marked: false },
      { ch: '懂', py: 'dǒng', marked: true },
    ],
    end: '',
  });
  expect(words.at(-1)).toMatchObject({ w: '吗', end: '？' });
});

const texts = (
  await Promise.all(
    readingStories.map(async ({ id }) => ({
      id,
      rules: (await loadStoryGrammar(id)).flatMap(({ rules }) => rules),
    })),
  )
).filter(({ rules }) => rules.length);

describe.each(texts)('the grammar of $id', ({ rules }) => {
  it('has unique ids and sentences', () => {
    const ids = rules.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    const sentences = rules.flatMap(({ examples }) =>
      examples.map(({ zh }) => zh),
    );
    expect(new Set(sentences).size).toBe(sentences.length);
  });

  it.each(rules)(
    '$zh: complete examples with the rule marked',
    ({ examples }) => {
      expect(examples).toHaveLength(EXAMPLES);
      for (const { zh, en, words } of examples) {
        const chars = words.flatMap((word) => word.chars);
        expect(zh).toMatch(/[。？]$/u);
        expect(en, zh).toMatch(/[.?!]$/);
        expect(en, zh).not.toMatch(HAN);
        for (const { ch, py } of chars)
          expect(py, `${ch} in ${zh}`).toMatch(/^\p{Ll}+$/u);
        expect(
          chars.some(({ marked }) => marked),
          zh,
        ).toBe(true);
      }
    },
  );

  it('has a card for every word, with the same reading', () => {
    // 一 and 不 change their tone in speech, and a doubled verb loses it.
    const plain = (w: string, py: string) => {
      const joined = py.toLowerCase().replace(/[\s'’]/g, '');
      return /[一不]|(.)\1/u.test(w)
        ? joined.normalize('NFD').replace(/\p{M}/gu, '')
        : joined;
    };
    for (const { examples } of rules)
      for (const { zh, words } of examples)
        for (const { w, chars } of words) {
          const entry = vocabularyEntry(w);
          expect.soft(entry, `${w}: ${zh}`).toBeTruthy();
          if (!entry || w.length === 1) continue;
          expect
            .soft(plain(w, chars.map(({ py }) => py).join('')), `${w}: ${zh}`)
            .toBeOneOf(entry.py.split('/').map((py) => plain(w, py)));
        }
  });
});

it('every example has as many syllables as characters', async () => {
  const files = import.meta.glob<readonly StoryGrammarSource[]>(
    '../data/*.grammar.ts',
    { import: 'grammar' },
  );
  const lines = (
    await Promise.all(Object.values(files).map((load) => load()))
  ).flatMap((groups) =>
    groups.flatMap(({ rules }) =>
      rules.flatMap(({ examples }) => examples.trim().split('\n')),
    ),
  );
  for (const line of lines) {
    const [zh = '', py = '', ...rest] = line.split('|');
    expect(rest, line).toHaveLength(1);
    expect(py.split(' '), line).toHaveLength(
      [...zh].filter((ch) => HAN.test(ch)).length,
    );
  }
});
