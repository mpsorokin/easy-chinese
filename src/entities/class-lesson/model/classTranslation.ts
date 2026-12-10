import {
  OPTIONS,
  shuffle,
  type ChoiceQuestion,
} from '@/entities/practice/@x/class-lesson.ts';
import { HSK1_LEVEL } from '@/entities/hanzi/@x/class-lesson.ts';
import type { HskWord } from '@/shared/content/index.ts';
import type { ClassLesson } from '@/entities/class-lesson/model/classLessons.ts';
import { classGlosses } from '@/entities/class-lesson/model/classGlosses.ts';
import { wordSpeech } from '@/entities/class-lesson/model/classPronunciation.ts';
import { type TranslationDirection } from '@/shared/config/index.ts';

const hskGloss = new Map(HSK1_LEVEL.words.map((word) => [word.w, word.en]));
const BOLD_HAN = /^\*\*(\p{Script=Han}+)\*\*$/u;

// The words of a lesson's vocabulary tables that have an English gloss: classGlosses.ts
// (made to tell the words of a lesson apart) or else the HSK list's.
export function classTranslationWords(lesson: ClassLesson): HskWord[] {
  const words = new Map<string, HskWord>();
  for (const section of lesson.sections) {
    if (section.kind !== 'vocabulary') continue;
    for (const block of section.blocks) {
      if (block.type !== 'table') continue;
      const { columns, rows } = block.table;
      const hanzi = columns.indexOf('hanzi');
      const pinyin = columns.indexOf('pinyin');
      if (hanzi < 0 || pinyin < 0) continue;
      for (const row of rows) {
        const w = BOLD_HAN.exec(row[hanzi] ?? '')?.[1];
        const py = row[pinyin];
        const en = w && (classGlosses[w] ?? hskGloss.get(w));
        if (w && py && en && !words.has(w)) words.set(w, { w, py, en });
      }
    }
  }
  return [...words.values()];
}

// A round covers at most this many words; a longer lesson is split into parts of even size.
export const PART_MAX = 20;

// The words of a lesson cut, in lesson order, into parts whose sizes differ by at most one.
export function classTranslationParts(words: readonly HskWord[]): HskWord[][] {
  const count = Math.max(1, Math.ceil(words.length / PART_MAX));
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

// Homophones make one audible prompt and share a single answer option.
function listeningWords(words: readonly HskWord[]): PracticeWord[] {
  const groups = new Map<string, [HskWord, ...HskWord[]]>();
  for (const word of words) {
    const pronunciation = word.py
      .toLowerCase()
      .normalize()
      .replace(/[\s'’]+/gu, '');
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

// A round needs enough distinct meanings for the wrong options of every question.
export const canPracticeClass = (
  words: readonly HskWord[],
  direction?: TranslationDirection,
) =>
  new Set(
    (direction === 'listen-en' ? listeningWords(words) : words).map(
      ({ en }) => en,
    ),
  ).size >= OPTIONS;

// Asks every word once; the wrong options come from `pool` (by default the same words).
// `item` names the asked words, joined by 、 when homophones share a question.
export function classTranslationQuestions(
  words: readonly HskWord[],
  direction: TranslationDirection,
  pool: readonly HskWord[] = words,
): ChoiceQuestion[] {
  const toChinese = direction === 'en-zh';
  const listening = direction === 'listen-en';
  const entries: readonly PracticeWord[] = listening
    ? listeningWords(words)
    : words;
  const others: readonly PracticeWord[] = listening
    ? listeningWords(pool)
    : pool;
  return shuffle(entries).flatMap((word): ChoiceQuestion[] => {
    const right = toChinese ? word.w : word.en;
    const wrong = new Set(
      others
        .filter((other) => other.w !== word.w && other.en !== word.en)
        .map((other) => (toChinese ? other.w : other.en)),
    );
    if (wrong.size < OPTIONS - 1) return [];

    const options = shuffle([
      right,
      ...shuffle([...wrong]).slice(0, OPTIONS - 1),
    ]);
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
        answer: options.indexOf(right),
        reveal: `${word.variants ?? word.w} · ${word.py} — ${word.en}`,
        audio: { text: word.w, afterAnswer: toChinese },
        item: word.variants ?? word.w,
      },
    ];
  });
}

// The words a question asked (see `item` above).
export const questionWords = (item: string | undefined) =>
  item ? item.split('、') : [];

// The mistakes round: each word once, read or recalled at random, with wrong options from
// the whole lesson.
export function classMistakeQuestions(
  words: readonly HskWord[],
  pool: readonly HskWord[],
  rng: () => number = Math.random,
): ChoiceQuestion[] {
  return shuffle(words).flatMap((word) =>
    classTranslationQuestions(
      [word],
      rng() < 0.5 ? 'zh-en' : 'en-zh',
      pool,
    ).map((question) => ({
      ...question,
      audio: { text: word.w },
    })),
  );
}
