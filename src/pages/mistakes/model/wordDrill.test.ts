import { expect, it } from 'vitest';
import { classLessons } from '@/entities/class-lesson/index.ts';
import { readingStories } from '@/entities/story/index.ts';
import { lessonUnit } from '@/features/journey/index.ts';
import { storyPractice } from '@/features/story-practice/index.ts';
import { wordQuestion } from './wordDrill.ts';

// A type of exercise without a question would be passed over in silence.
it('has every type of exercise for every word of every lesson and story', () => {
  const lists = [
    ...classLessons.map(lessonUnit),
    ...readingStories.map((story) => storyPractice(story)),
  ];
  for (const { words, modes } of lists)
    for (const word of words)
      for (const mode of modes) {
        const question = wordQuestion(mode, word, words);
        expect(question?.item, `${word.w} ${mode}`).toBe(word.w);
        if (question?.kind === 'choice')
          expect(new Set(question.options).size).toBe(4);
      }
});
