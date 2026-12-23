import {
  OPTIONS,
  choice,
  formatReveal,
  pick,
  type ChoiceQuestion,
  type Rng,
} from '@/entities/exercise/@x/class-lesson.ts';
import { shuffle } from '@/shared/lib/index.ts';
import { HSK1_LEVEL } from '@/entities/hanzi/@x/class-lesson.ts';
import type { HskWord } from '@/shared/content/index.ts';
import type { ClassLesson } from '@/entities/class-lesson/model/classLessons.ts';
import { classGlosses } from '@/entities/class-lesson/model/classGlosses.ts';
import { vocabularyRows } from '@/entities/class-lesson/model/classVocabulary.ts';
import { wordSpeech } from '@/entities/class-lesson/model/classPronunciation.ts';
import { type TranslationDirection } from '@/shared/config/index.ts';

const hskGloss = new Map(HSK1_LEVEL.words.map((word) => [word.w, word.en]));

// The words of a lesson's vocabulary tables that have an English gloss: classGlosses.ts
// (made to tell the words of a lesson apart) or else the HSK list's.
export function classTranslationWords(lesson: ClassLesson): HskWord[] {
  const words = new Map<string, HskWord>();
  for (const { w, py } of vocabularyRows(lesson)) {
    const en = classGlosses[w] ?? hskGloss.get(w);
    if (py && en && !words.has(w)) words.set(w, { w, py, en });
  }
  return [...words.values()];
}

// A round covers PART_MIN to PART_MAX words; a longer lesson is split into parts of even size.
export const PART_MAX = 15;
export const PART_MIN = 10;

// The words of a lesson cut, in lesson order, into parts of at most `max` words whose
// sizes differ by at most one. Splitting never makes parts under `min` words: a list too
// short for that (16 to 19 words with the defaults) stays one part.
export function classTranslationParts(
  words: readonly HskWord[],
  max: number = PART_MAX,
  min: number = PART_MIN,
): HskWord[][] {
  let count = Math.max(1, Math.ceil(words.length / max));
  while (count > 1 && Math.floor(words.length / count) < min) count--;
  const parts: HskWord[][] = [];
  let start = 0;
  for (let index = 0; index < count; index++) {
    const size = Math.ceil((words.length - start) / (count - index));
    parts.push(words.slice(start, start + size));
    start += size;
  }
  return parts;
}

type PracticeWord = HskWord & { variants?: string };

// Two words with the same one cannot be told apart by ear.
export const soundOf = ({ py }: HskWord) =>
  py
    .toLowerCase()
    .normalize()
    .replace(/[\s'’]+/gu, '');

// Homophones make one audible prompt and share a single answer option.
function listeningWords(words: readonly HskWord[]): PracticeWord[] {
  const groups = new Map<string, [HskWord, ...HskWord[]]>();
  for (const word of words) {
    const pronunciation = soundOf(word);
    const group = groups.get(pronunciation);
    if (group) group.push(word);
    else groups.set(pronunciation, [word]);
  }
  const entries = [...groups.values()].map((group) => {
    const glosses = [...new Set(group.map(({ en }) => en))];
    const en = glosses.join(' / ');
    return {
      ...group[0],
      variants: group.map(({ w }) => w).join('、'),
      en,
      shortGloss:
        group.length > 1
          ? [
              ...new Set(
                glosses.map((gloss) => gloss.replace(/ \([^()]*\)$/u, '')),
              ),
            ].join(' / ')
          : en,
    };
  });
  const used = new Set(entries.map(({ en }) => en));
  return entries.map(({ shortGloss, ...entry }) => {
    if (!shortGloss || used.has(shortGloss)) return entry;
    used.add(shortGloss);
    return { ...entry, en: shortGloss };
  });
}

// A round needs enough distinct meanings (or sounds, to pick a heard word) for the wrong
// options of every question.
export const canPracticeClass = (
  words: readonly HskWord[],
  direction?: TranslationDirection,
) =>
  new Set(
    direction === 'listen-zh'
      ? words.map(soundOf)
      : (direction === 'listen-en' ? listeningWords(words) : words).map(
          ({ en }) => en,
        ),
  ).size >= OPTIONS;

// Sound → word: the word is only heard; pick its characters. Words that sound the same are
// left out of the options: the ear cannot tell them apart.
function heardWordQuestions(
  words: readonly HskWord[],
  pool: readonly HskWord[],
  rng: Rng,
): ChoiceQuestion[] {
  return shuffle(words, rng).flatMap((word): ChoiceQuestion[] => {
    const wrong = pick(
      [
        pool
          .filter((other) => soundOf(other) !== soundOf(word))
          .map(({ w }) => w),
      ],
      OPTIONS - 1,
      new Set([word.w]),
      rng,
    );
    if (wrong.length < OPTIONS - 1) return [];
    return [
      {
        kind: 'choice',
        mode: 'listen',
        optionLang: 'zh',
        prompt: word.w,
        hint: word.py,
        ...choice(word.w, wrong, rng),
        reveal: formatReveal(word.w, word.py, word.en),
        audio: { text: wordSpeech(word) },
        item: word.w,
      },
    ];
  });
}

// Asks every word once; the wrong options come from `pool` (by default the same words),
// which holds the asked words too.
// A shared audio prompt keeps the spoken word as its queue target and shows every homophone after answering.
export function classTranslationQuestions(
  words: readonly HskWord[],
  direction: TranslationDirection,
  pool: readonly HskWord[] = words,
  rng: Rng = Math.random,
): ChoiceQuestion[] {
  if (direction === 'listen-zh') return heardWordQuestions(words, pool, rng);
  const toChinese = direction === 'en-zh';
  const listening = direction === 'listen-en';
  const others: readonly PracticeWord[] = listening
    ? listeningWords(pool)
    : pool;
  // Homophones are grouped over the pool, or one could be offered as a wrong answer.
  const asked = new Set(words.map(({ w }) => w));
  const entries: readonly PracticeWord[] = listening
    ? others.flatMap((group) => {
        const w = group.variants?.split('、').find((word) => asked.has(word));
        return w ? [{ ...group, w }] : [];
      })
    : words;
  return shuffle(entries, rng).flatMap((word): ChoiceQuestion[] => {
    const right = toChinese ? word.w : word.en;
    const wrong = pick(
      [
        others
          .filter((other) => other.w !== word.w && other.en !== word.en)
          .map((other) => (toChinese ? other.w : other.en)),
      ],
      OPTIONS - 1,
      new Set([right]),
      rng,
    );
    if (wrong.length < OPTIONS - 1) return [];

    const { options, answer } = choice(right, wrong, rng);
    // The Chinese options can each be heard before answering, the asked word's too.
    const byWord = new Map([...others, word].map((other) => [other.w, other]));
    return [
      {
        kind: 'choice',
        ...(toChinese
          ? {
              mode: 'toWord',
              optionLang: 'zh',
              optionAudio: options.map((option) =>
                wordSpeech(byWord.get(option)!),
              ),
            }
          : {}),
        ...(listening ? { mode: 'listenOnly', hint: word.py } : {}),
        prompt: toChinese ? word.en : (word.variants ?? word.w),
        options,
        answer,
        reveal: formatReveal(word.variants ?? word.w, word.py, word.en),
        audio: { text: word.w, afterAnswer: toChinese },
        item: word.w,
      },
    ];
  });
}
