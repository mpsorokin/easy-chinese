import { expect, it } from 'vitest';
import { classLessons } from '@/entities/class-lesson/model/classLessons.ts';
import { classTranslationWords } from '@/entities/class-lesson/model/classTranslation.ts';
import { classWritingQuestions } from '@/entities/class-lesson/model/classWriting.ts';

const words = [
  { w: '咖啡', py: 'kāfēi', en: 'coffee' },
  { w: '喝', py: 'hē', en: 'to drink' },
  { w: '水', py: 'shuǐ', en: 'water' },
  { w: '喝水', py: 'hē shuǐ', en: 'to drink water' },
];

it('writes each word once, even when its characters repeat', () => {
  const questions = classWritingQuestions(words);
  expect(questions).toHaveLength(words.length);
  expect(questions.map(({ answer, mode }) => [answer, mode])).toEqual(
    expect.arrayContaining([
      ['咖啡', 'class-word'],
      ['喝', 'class-character'],
      ['水', 'class-character'],
      ['喝水', 'class-word'],
    ]),
  );
});

it('puts the words in a random order', () => {
  const order = (rng: () => number) =>
    classWritingQuestions(words, rng).map(({ answer }) => answer);
  expect(order(() => 0)).not.toEqual(order(() => 0.99));
});

it('names a word by its gloss and pinyin', () => {
  const coffee = classWritingQuestions(words).find(
    ({ answer }) => answer === '咖啡',
  )!;
  expect([coffee.prompt, coffee.hint]).toEqual(['coffee', 'kāfēi']);
});

it('every class lesson has a writing task per word', () => {
  for (const lesson of classLessons) {
    const all = classTranslationWords(lesson);
    const questions = classWritingQuestions(all);
    expect(questions).toHaveLength(all.length);
    for (const q of questions) {
      expect(q.prompt).not.toBe('');
      expect(q.hint).not.toBe('');
    }
  }
});
