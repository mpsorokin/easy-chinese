import { expect, it } from 'vitest';
import { classLessons } from './classLessons.ts';
import {
  canPracticeClassPronunciation,
  classPronunciationQuestions,
} from './classPronunciation.ts';
import {
  classTranslationParts,
  classTranslationWords,
} from './classTranslation.ts';

it.each(classLessons.filter((lesson) => classTranslationWords(lesson).length))(
  'asks every word of each part of lesson $id once, with four audible pinyin choices',
  (lesson) => {
    const all = classTranslationWords(lesson);
    for (const words of classTranslationParts(all)) {
      expect(canPracticeClassPronunciation(words)).toBe(true);
      const questions = classPronunciationQuestions(words, all, () => 0.5);
      expect(questions.map(({ prompt }) => prompt).sort()).toEqual(
        words.map(({ w }) => w).sort(),
      );
      for (const q of questions) {
        const word = words.find(({ w }) => w === q.prompt)!;
        expect(q.options[q.answer]).toBe(word.py);
        expect(q.item).toBe(word.w);
        expect(new Set(q.options).size).toBe(4);
        expect(new Set(q.optionAudio).size).toBe(4);
        expect(q.reveal).toBe(`${word.w} · ${word.py}`);
      }
    }
  },
);

it('never offers a homophone as a wrong option and speaks 好 as its homophone', () => {
  const words = [
    { w: '他', py: 'tā', en: 'he' },
    { w: '她', py: 'tā', en: 'she' },
    { w: '好', py: 'hǎo', en: 'good' },
    { w: '水', py: 'shuǐ', en: 'water' },
    { w: '茶', py: 'chá', en: 'tea' },
  ];
  const questions = classPronunciationQuestions(words);
  const he = questions.find(({ prompt }) => prompt === '他')!;
  expect(he.options.filter((option) => option === 'tā')).toHaveLength(1);
  const good = questions.find(({ prompt }) => prompt === '好')!;
  expect(good.optionAudio?.[good.answer]).toBe('郝');
});
