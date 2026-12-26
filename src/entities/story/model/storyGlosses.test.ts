import { expect, it } from 'vitest';
import { storyGlosses } from '@/entities/story/model/storyGlosses.ts';

const HAN = /^\p{Script=Han}+$/u;
// Pinyin letters with tone marks (capitals in names), spaces and an apostrophe.
const PINYIN = /^[a-zāáǎàēéěèīíǐìǹōóǒòūúǔùǖǘǚǜü'’ ]+$/iu;

it('gives every story word its characters, pinyin and English', () => {
  for (const { w, py, en } of storyGlosses) {
    expect(w, w).toMatch(HAN);
    expect(py, w).toMatch(PINYIN);
    expect(en.trim(), w).not.toBe('');
    expect(en, w).not.toMatch(/\p{Script=Cyrillic}/u);
  }
});

it('lists each story word once', () => {
  const words = storyGlosses.map(({ w }) => w);
  expect(new Set(words).size).toBe(words.length);
});
