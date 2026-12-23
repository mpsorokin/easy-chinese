import { expect, it } from 'vitest';
import { classLessons } from '@/entities/class-lesson/index.ts';
import { readingStories } from '@/entities/story/index.ts';
import { lessonUnit } from '@/features/journey/index.ts';
import { storyPractice } from '@/features/story-practice/index.ts';
import { seeded } from '@/shared/lib/test/rng.ts';
import { drillModes, wordQuestion } from './wordDrill.ts';

const lists = [
  ...classLessons.map(lessonUnit),
  ...readingStories.map((story) => storyPractice(story)),
];

// A type of exercise without a question would be passed over in silence.
it('has every type of exercise but writing for every word of every lesson and story', () => {
  for (const { words, modes } of lists) {
    expect(drillModes(modes)).toEqual(modes.filter((mode) => mode !== 'write'));
    if (words.length && modes.length)
      expect(drillModes(modes).length).toBeGreaterThan(0);
    for (const word of words)
      for (const mode of drillModes(modes)) {
        // Also when all the words were missed.
        for (const mistakes of [[], words]) {
          const question = wordQuestion(mode, word, words, mistakes);
          expect(question?.item, `${word.w} ${mode}`).toBe(word.w);
          if (question?.kind === 'choice')
            expect(new Set(question.options).size).toBe(4);
        }
      }
  }
});

it('always offers a word that is not a mistake', () => {
  const { words, modes } = lessonUnit(classLessons[2]!);
  const mistakes = words.slice(0, 11);
  const others = words.slice(11);
  expect(others.length).toBeGreaterThan(0);
  for (let seed = 0; seed < 20; seed++)
    for (const mode of drillModes(modes))
      for (const word of mistakes) {
        const q = wordQuestion(mode, word, words, mistakes, seeded(seed));
        if (q?.kind !== 'choice') throw new Error('choice expected');
        const wrong = q.options.filter((_, k) => k !== q.answer);
        const isOther = (option: string) =>
          others.some(({ w, py, en }) => [w, py, en].includes(option)) ||
          // Homophones share one option: "he / she".
          others.some(({ en }) => option.split(' / ').includes(en));
        expect(wrong.some(isOther), `${word.w} ${mode} ${wrong.join()}`).toBe(
          true,
        );
      }
});
