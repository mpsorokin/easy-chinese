import { expect, it } from 'vitest';
import { classGlosses } from '@/entities/class-lesson/model/classGlosses.ts';

const HAN = /^\p{Script=Han}+$/u;

it('glosses Chinese words with English text', () => {
  for (const [word, gloss] of Object.entries(classGlosses)) {
    expect(word, word).toMatch(HAN);
    expect(gloss.trim(), word).toBe(gloss);
    expect(gloss, word).toMatch(/^[\x20-\x7e]+$/);
    // English only: the app has no Russian (or any Cyrillic) text.
    expect(gloss, word).not.toMatch(/\p{Script=Cyrillic}/u);
  }
});
