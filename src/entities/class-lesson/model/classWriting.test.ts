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

it('writes each new character four times, then a longer word twice', () => {
  const questions = classWritingQuestions(words);
  expect(questions.map(({ answer, mode }) => [answer, mode])).toEqual([
    ['咖', 'class-character'],
    ['啡', 'class-character'],
    ['咖啡', 'class-word'],
    ['喝', 'class-character'],
    ['水', 'class-character'],
    ['喝水', 'class-word'],
  ]);
});

it('names a character by its own word, the HSK list or its word', () => {
  const questions = classWritingQuestions(words);
  const of = (c: string) => questions.find(({ answer }) => answer === c)!;
  expect([of('喝').prompt, of('喝').hint]).toEqual(['to drink', 'hē']);
  expect(of('咖').hint).toBe('kā');
});

it('every class lesson has something to write', () => {
  for (const lesson of classLessons) {
    const all = classTranslationWords(lesson);
    if (!all.length) continue;
    const questions = classWritingQuestions(all);
    expect(questions.length).toBeGreaterThan(0);
    for (const q of questions) {
      expect(q.prompt).not.toBe('');
      expect(q.hint).not.toBe('');
    }
  }
});
