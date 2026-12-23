// Questions about single characters: meaning, pinyin and listening.
import type { HskChar } from '@/shared/content/index.ts';
import {
  OPTIONS,
  type ChoiceQuestion,
  type Rng,
} from '@/entities/exercise/model/types.ts';
import { choice, pick, shuffle } from '@/entities/exercise/model/random.ts';
import { toneVariants } from '@/entities/exercise/model/pinyin.ts';
import { formatReveal } from '@/entities/exercise/model/reveal.ts';

// Makes a quiz that asks every character once, in random order. The wrong options come from
// the set itself first, then from the pool (the whole level).
const charQuiz =
  ({
    pickBy,
    indistinct,
    closest,
    question,
  }: {
    // What the options show: the character, its pinyin or its meaning.
    pickBy: keyof HskChar;
    // Characters that share this with the asked one are left out of the options: they
    // would be right too.
    indistinct?: keyof HskChar;
    // Wrong options to take before any other.
    closest?: (e: HskChar) => string[];
    // What sets the question apart from "the character is shown and heard".
    question?: (e: HskChar, options: string[]) => Partial<ChoiceQuestion>;
  }) =>
  (
    chars: readonly HskChar[],
    pool: readonly HskChar[],
    rng: Rng = Math.random,
  ): ChoiceQuestion[] => {
    const sources = [chars, pool].map((list) => list.map((x) => x[pickBy]));
    return shuffle(chars, rng).map((e) => {
      const alike = indistinct
        ? [...chars, ...pool].filter((x) => x[indistinct] === e[indistinct])
        : [];
      const wrong = pick(
        closest ? [closest(e), ...sources] : sources,
        OPTIONS - 1,
        new Set([e[pickBy], ...alike.map((x) => x[pickBy])]),
        rng,
      );
      const { options, answer } = choice(e[pickBy], wrong, rng);
      return {
        kind: 'choice',
        prompt: e.c,
        audio: { text: e.c },
        ...question?.(e, options),
        options,
        answer,
        reveal: formatReveal(e.c, e.py, e.en),
        item: e.c,
      };
    });
  };

// Character → meaning.
export const meaningQuiz = charQuiz({ pickBy: 'en' });

// Character → pinyin. The same syllable with other tones comes first (tone practice).
export const pinyinQuiz = charQuiz({
  pickBy: 'py',
  closest: (e) =>
    toneVariants(e.py)
      .filter((py) => py !== e.py)
      .slice(0, 2),
  question: (e) => ({
    hint: e.en,
    optionLang: 'pinyin',
    audio: { text: e.c, afterAnswer: true },
  }),
});

// Sound → character: the character is only heard (it shows once answered). Characters read
// exactly the same way cannot be told apart by ear.
export const listenQuiz = charQuiz({
  pickBy: 'c',
  indistinct: 'py',
  question: (e) => ({ mode: 'listen', optionLang: 'zh', hint: e.py }),
});

// Meaning → character: the English is shown; each option can be heard.
export const toCharQuiz = charQuiz({
  pickBy: 'c',
  indistinct: 'en',
  question: (e, options) => ({
    mode: 'toWord',
    optionLang: 'zh',
    optionAudio: options,
    prompt: e.en,
    audio: { text: e.c, afterAnswer: true },
  }),
});

// Sound → meaning: the character is only heard (it shows once answered). Meanings of
// characters read exactly the same way are left out: the ear cannot tell them.
export const listenMeaningQuiz = charQuiz({
  pickBy: 'en',
  indistinct: 'py',
  question: (e) => ({ mode: 'listenOnly', hint: e.py }),
});
