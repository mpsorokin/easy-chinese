import { expect, it } from 'vitest';
import { readingStory } from '@/entities/story/index.ts';
import { vocabularyEntry } from '@/entities/vocabulary/index.ts';
import { hasStoryCards, storyExamples } from './storyCards.ts';
import { storyPracticeWords } from './storyPractice.ts';
import { storySentences } from './storySentences.ts';

const HAN = /\p{Script=Han}/u;
const syllables = (py: string) =>
  py
    .replace(/[?.!,;:]/g, '')
    .split(' ')
    .filter(Boolean);

it('gives every word three different sentences with the word read and marked', () => {
  for (const [word, lines] of Object.entries(storySentences)) {
    const reading = vocabularyEntry(word)!.py.toLowerCase().replace(/\s/g, '');
    const examples = storyExamples(word);
    expect(new Set(lines).size, word).toBe(3);
    for (const { zh, py, en, marks } of examples) {
      expect(en, zh).toMatch(/^[\x20-\x7e]+[.?!]$/);
      const all = syllables(py);
      expect(all, zh).toHaveLength([...zh].filter((c) => HAN.test(c)).length);
      // Exactly the word, once, and nowhere else in the sentence.
      expect([...marks].map((i) => zh[i]).join(''), zh).toBe(word);
      expect(zh.split(word), zh).toHaveLength(2);
      const from = [...zh.slice(0, Math.min(...marks))].filter((c) =>
        HAN.test(c),
      ).length;
      expect(all.slice(from, from + word.length).join(''), zh).toBe(reading);
    }
  }
});

it('offers flashcards only for a story whose words all have sentences', () => {
  const words = (id: string) => storyPracticeWords(readingStory(id)!);
  expect(hasStoryCards(words('a-new-friend-in-shanghai'))).toBe(true);
  expect(hasStoryCards(words('my-new-friend'))).toBe(false);
  expect(hasStoryCards([])).toBe(false);
});
