// Questions about single characters: meaning, pinyin and listening.
import type { HskChar } from '@/shared/content/index.ts';
import { OPTIONS } from '@/entities/exercise/model/types.ts';
import type { ChoiceQuestion, Rng } from '@/entities/exercise/model/types.ts';
import { choice, pick, shuffle } from '@/entities/exercise/model/random.ts';
import { toneVariants } from '@/entities/exercise/model/pinyin.ts';
import { formatReveal } from '@/entities/exercise/model/reveal.ts';

const reveal = (e: HskChar) => formatReveal(e.c, e.py, e.en);

// Character → meaning. Distractors come from the lesson first, then from the whole level.
export function meaningQuiz(
  chars: readonly HskChar[],
  pool: readonly HskChar[],
  rng: Rng = Math.random,
): ChoiceQuestion[] {
  return shuffle(chars, rng).map((e) => {
    const wrong = pick(
      [chars.map((x) => x.en), pool.map((x) => x.en)],
      OPTIONS - 1,
      new Set([e.en]),
      rng,
    );
    return {
      kind: 'choice',
      prompt: e.c,
      ...choice(e.en, wrong, rng),
      reveal: reveal(e),
      audio: { text: e.c },
      item: e.c,
    };
  });
}

// Character → pinyin. Distractors: the same syllable with other tones first (tone practice),
// then readings of other characters in the lesson and level.
export function pinyinQuiz(
  chars: readonly HskChar[],
  pool: readonly HskChar[],
  rng: Rng = Math.random,
): ChoiceQuestion[] {
  return shuffle(chars, rng).map((e) => {
    const tones = toneVariants(e.py).filter((p) => p !== e.py);
    const wrong = pick(
      [tones.slice(0, 2), chars.map((x) => x.py), pool.map((x) => x.py)],
      OPTIONS - 1,
      new Set([e.py]),
      rng,
    );
    return {
      kind: 'choice',
      prompt: e.c,
      hint: e.en,
      optionLang: 'pinyin',
      ...choice(e.py, wrong, rng),
      reveal: reveal(e),
      audio: { text: e.c, afterAnswer: true },
      item: e.c,
    };
  });
}

// Sound → character: the character is only heard (it shows once answered); pick it among
// characters of the set first, then of the pool. Characters read exactly the same way are
// left out of the options: they cannot be told apart by ear.
export function listenQuiz(
  chars: readonly HskChar[],
  pool: readonly HskChar[],
  rng: Rng = Math.random,
): ChoiceQuestion[] {
  const all = [...chars, ...pool];
  return shuffle(chars, rng).map((e) => {
    const sameSound = all.filter((x) => x.py === e.py).map((x) => x.c);
    const wrong = pick(
      [chars.map((x) => x.c), pool.map((x) => x.c)],
      OPTIONS - 1,
      new Set([e.c, ...sameSound]),
      rng,
    );
    return {
      kind: 'choice',
      mode: 'listen',
      optionLang: 'zh',
      prompt: e.c,
      hint: e.py,
      ...choice(e.c, wrong, rng),
      reveal: reveal(e),
      audio: { text: e.c },
      item: e.c,
    };
  });
}

// Meaning → character: the English is shown, pick the character; each option can be heard.
// Characters that share the asked meaning are left out of the options.
export function toCharQuiz(
  chars: readonly HskChar[],
  pool: readonly HskChar[],
  rng: Rng = Math.random,
): ChoiceQuestion[] {
  const all = [...chars, ...pool];
  return shuffle(chars, rng).map((e) => {
    const sameMeaning = all.filter((x) => x.en === e.en).map((x) => x.c);
    const wrong = pick(
      [chars.map((x) => x.c), pool.map((x) => x.c)],
      OPTIONS - 1,
      new Set([e.c, ...sameMeaning]),
      rng,
    );
    const { options, answer } = choice(e.c, wrong, rng);
    return {
      kind: 'choice',
      mode: 'toWord',
      optionLang: 'zh',
      optionAudio: options,
      prompt: e.en,
      options,
      answer,
      reveal: reveal(e),
      audio: { text: e.c, afterAnswer: true },
      item: e.c,
    };
  });
}

// Sound → meaning: the character is only heard (it shows once answered); pick its meaning.
// Meanings of characters read exactly the same way are left out: the ear cannot tell them.
export function listenMeaningQuiz(
  chars: readonly HskChar[],
  pool: readonly HskChar[],
  rng: Rng = Math.random,
): ChoiceQuestion[] {
  const all = [...chars, ...pool];
  return shuffle(chars, rng).map((e) => {
    const sameSound = all.filter((x) => x.py === e.py).map((x) => x.en);
    const wrong = pick(
      [chars.map((x) => x.en), pool.map((x) => x.en)],
      OPTIONS - 1,
      new Set([e.en, ...sameSound]),
      rng,
    );
    return {
      kind: 'choice',
      mode: 'listenOnly',
      prompt: e.c,
      hint: e.py,
      ...choice(e.en, wrong, rng),
      reveal: reveal(e),
      audio: { text: e.c },
      item: e.c,
    };
  });
}
