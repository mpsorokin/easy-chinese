import { describe, expect, it } from 'vitest';
import { OPTIONS } from '@/entities/exercise/model/exercises.ts';
import {
  classLessons,
  parseClassLesson,
} from '@/entities/class-lesson/model/classLessons.ts';
import {
  canPracticeClass,
  PART_MAX,
  PART_MIN,
  classTranslationParts,
  classTranslationQuestions,
  classTranslationWords,
} from '@/entities/class-lesson/model/classTranslation.ts';
import { classWritingQuestions } from '@/entities/class-lesson/model/classWriting.ts';
import { classPronunciationQuestions } from '@/entities/class-lesson/model/classPronunciation.ts';
import { seeded } from '@/shared/lib/test/rng.ts';

const lesson = parseClassLesson(
  1,
  `# 第一课 · Dì yī kè · Урок 1

## 你好！ Приветствие

Вступление.

## 1. Основная лексика

| 汉字 | Pinyin | Перевод |
| --- | --- | --- |
| **你** | nǐ | ты |
| **好** | hǎo | хорошо |
| **我** | wǒ | я |
| **很** | hěn | очень |
| **你** | nǐ | ты |
| **八** | bā | восемь |
| 不是 | bú shì | не |

## 2. Грамматика

| 汉字 | Pinyin | Перевод |
| --- | --- | --- |
| **他** | tā | он |
`,
)!;

describe('classTranslationWords', () => {
  const words = classTranslationWords(lesson);

  it('takes bold words of the vocabulary once, with their glosses', () => {
    expect(words.map(({ w }) => w)).toEqual(['你', '好', '我', '很', '八']);
    expect(words[0]).toEqual({ w: '你', py: 'nǐ', en: 'you (singular)' });
  });

  it('falls back to the HSK gloss', () => {
    expect(words.find(({ w }) => w === '八')?.en).toBe('eight');
  });

  it('skips a vocabulary table that has no hanzi or pinyin column', () => {
    const bare = parseClassLesson(
      9,
      `# 九 · jiǔ · Урок 9

## 主题 Заголовок

Вступление.

## 1. Основная лексика

| Пример |
| --- |
| x |
`,
    )!;
    expect(classTranslationWords(bare)).toEqual([]);
  });
});

describe('classTranslationQuestions', () => {
  const words = classTranslationWords(lesson);

  it.each(['zh-en', 'en-zh'] as const)('asks every word (%s)', (direction) => {
    const questions = classTranslationQuestions(words, direction);
    expect(questions).toHaveLength(words.length);
    for (const q of questions) {
      expect(q.options).toHaveLength(OPTIONS);
      expect(new Set(q.options).size).toBe(OPTIONS);
      const word = words.find(
        ({ w, en }) => q.prompt === w || q.prompt === en,
      )!;
      expect(q.options[q.answer]).toBe(
        direction === 'en-zh' ? word.w : word.en,
      );
    }
  });

  it('builds the same round from the same random source', () => {
    const round = (seed: number) =>
      classTranslationQuestions(words, 'zh-en', words, seeded(seed));
    expect(round(7)).toEqual(round(7));
  });

  it('lets every Chinese option be heard in English → Chinese', () => {
    for (const q of classTranslationQuestions(words, 'en-zh')) {
      expect(q.optionAudio).toHaveLength(OPTIONS);
      q.options.forEach((option, k) => {
        const homophone: Record<string, string> = {
          好: '郝',
          都: '兜',
          要: '耀',
        };
        expect(q.optionAudio![k]).toBe(homophone[option] ?? option);
      });
    }
    expect(
      classTranslationQuestions(words, 'zh-en')[0]!.optionAudio,
    ).toBeUndefined();
  });

  it('needs enough meanings to build questions', () => {
    expect(canPracticeClass(words)).toBe(true);
    expect(canPracticeClass(words.slice(0, OPTIONS - 1))).toBe(false);
    expect(classTranslationQuestions(words.slice(0, 2), 'zh-en')).toEqual([]);
  });

  it('uses four distinct English options and groups identical readings', () => {
    const firstClass = classLessons.find(({ id }) => id === 1)!;
    const questions = classTranslationQuestions(
      classTranslationWords(firstClass),
      'listen-en',
    );

    expect(questions.length).toBeGreaterThan(0);
    for (const q of questions) {
      expect(q.mode).toBe('listenOnly');
      expect(q.optionLang).toBeUndefined();
      expect(q.audio?.afterAnswer).toBe(false);
      expect(q.options).toHaveLength(OPTIONS);
      expect(new Set(q.options).size).toBe(OPTIONS);
      expect(q.reveal.endsWith(q.options[q.answer]!)).toBe(true);
    }
    expect(questions.filter(({ hint }) => hint === 'tā')).toEqual([
      expect.objectContaining({ prompt: '他、她、它' }),
    ]);
    const they = questions.filter(({ hint }) => hint === 'tāmen');
    expect(they).toEqual([
      expect.objectContaining({ prompt: '他们、她们、它们' }),
    ]);
    expect(they[0]?.options[they[0].answer]).toBe('they');
  });

  it('plays a word to pick its characters, never offering a homophone', () => {
    const heard = [
      { w: '他', py: 'tā', en: 'he' },
      { w: '她', py: 'tā', en: 'she' },
      { w: '好', py: 'hǎo', en: 'good' },
      { w: '水', py: 'shuǐ', en: 'water' },
      { w: '茶', py: 'chá', en: 'tea' },
    ];
    const questions = classTranslationQuestions(heard, 'listen-zh');
    expect(questions).toHaveLength(heard.length);
    for (const q of questions) {
      expect(q).toMatchObject({ mode: 'listen', optionLang: 'zh' });
      expect(q.options[q.answer]).toBe(q.item);
      expect(new Set(q.options).size).toBe(OPTIONS);
      if (q.item === '他') expect(q.options).not.toContain('她');
      if (q.item === '她') expect(q.options).not.toContain('他');
    }
    // Spoken through a homophone: the voice reads 好 alone in another tone.
    expect(questions.find(({ item }) => item === '好')?.audio?.text).toBe('郝');
    expect(canPracticeClass(heard, 'listen-zh')).toBe(true);
    expect(canPracticeClass(heard.slice(0, 4), 'listen-zh')).toBe(false);
  });

  it('keeps the full gloss when the short one is already an answer', () => {
    const questions = classTranslationQuestions(
      [
        { w: '他', py: 'tā', en: 'person (male)' },
        { w: '她', py: 'tā', en: 'person (female)' },
        { w: '人', py: 'rén', en: 'person' },
        { w: '水', py: 'shuǐ', en: 'water' },
        { w: '茶', py: 'chá', en: 'tea' },
      ],
      'listen-en',
    );
    const homophones = questions.find(({ prompt }) => prompt === '他、她');
    expect(homophones?.options[homophones.answer]).toBe(
      'person (male) / person (female)',
    );
  });
});

it('every class lesson with vocabulary can be practised', () => {
  for (const lesson of classLessons) {
    if (!lesson.sections.some(({ kind }) => kind === 'vocabulary')) continue;
    for (const words of classTranslationParts(classTranslationWords(lesson))) {
      expect(canPracticeClass(words)).toBe(true);
      expect(canPracticeClass(words, 'listen-zh')).toBe(true);
      expect(canPracticeClass(words, 'listen-en')).toBe(true);
    }
  }
});

it('lists every vocabulary word once, in one lesson only', () => {
  const firstSeen = new Map<string, number>();
  for (const lesson of classLessons)
    for (const section of lesson.sections) {
      if (section.kind !== 'vocabulary') continue;
      for (const block of section.blocks) {
        if (block.type !== 'table') continue;
        const column = block.table.columns.indexOf('hanzi');
        if (column < 0) continue;
        for (const row of block.table.rows) {
          const word = (row[column] ?? '').replaceAll('**', '').trim();
          const earlier = firstSeen.get(word);
          expect(
            earlier,
            `${word} of lesson ${lesson.id} is already in lesson ${earlier}`,
          ).toBeUndefined();
          firstSeen.set(word, lesson.id);
        }
      }
    }
});

it.each(['zh-en', 'en-zh', 'listen-zh', 'listen-en'] as const)(
  'draws new options and a new place for the answer from round to round (%s)',
  (direction) => {
    for (const lesson of classLessons) {
      for (const words of classTranslationParts(
        classTranslationWords(lesson),
      )) {
        const seen = new Map<
          string,
          { sets: Set<string>; places: Set<number> }
        >();
        for (let round = 0; round < 30; round++)
          for (const q of classTranslationQuestions(words, direction)) {
            const entry = seen.get(q.prompt) ?? {
              sets: new Set(),
              places: new Set(),
            };
            entry.sets.add([...q.options].sort().join('|'));
            entry.places.add(q.answer);
            seen.set(q.prompt, entry);
          }
        for (const [prompt, { sets, places }] of seen) {
          expect(sets.size, `${lesson.id}: ${prompt}`).toBeGreaterThan(1);
          expect(places.size, `${lesson.id}: ${prompt}`).toBeGreaterThan(1);
        }
      }
    }
  },
);

describe('classTranslationParts', () => {
  const make = (count: number) =>
    Array.from({ length: count }, (_, index) => ({
      w: `字${index}`,
      py: `zì${index}`,
      en: `word ${index}`,
    }));
  const sizes = (count: number) =>
    classTranslationParts(make(count)).map((part) => part.length);

  it('keeps up to fifteen words in one part', () => {
    expect(sizes(5)).toEqual([5]);
    expect(sizes(15)).toEqual([15]);
    expect(sizes(0)).toEqual([0]);
  });

  it('keeps 16 to 19 words in one part rather than parts under ten', () => {
    expect(sizes(16)).toEqual([16]);
    expect(sizes(19)).toEqual([19]);
  });

  it('splits a longer list evenly into parts of ten to fifteen words', () => {
    expect(sizes(20)).toEqual([10, 10]);
    expect(sizes(31)).toEqual([11, 10, 10]);
    expect(sizes(40)).toEqual([14, 13, 13]);
    expect(sizes(53)).toEqual([14, 13, 13, 13]);
  });

  it('keeps every word once, in lesson order', () => {
    const words = make(53);
    expect(classTranslationParts(words).flat()).toEqual(words);
  });

  // Every exercise of a lesson works on the same parts, so they must be of one size.
  it.each(
    classLessons
      .map((lesson) => ({
        id: lesson.id,
        words: classTranslationWords(lesson),
      }))
      .filter(({ words }) => words.length > 0),
  )('gives lesson $id parts of equal size', ({ words }) => {
    const parts = classTranslationParts(words);
    const partSizes = parts.map((part) => part.length);
    expect(Math.max(...partSizes) - Math.min(...partSizes)).toBeLessThanOrEqual(
      1,
    );
    if (parts.length > 1) {
      expect(Math.max(...partSizes)).toBeLessThanOrEqual(PART_MAX);
      expect(Math.min(...partSizes)).toBeGreaterThanOrEqual(PART_MIN);
    } else expect(words.length).toBeLessThan(2 * PART_MIN);
    expect(parts.flat()).toEqual(words);
    // ...and ask every word of a part once (listening merges homophones on purpose).
    for (const part of parts) {
      expect(classTranslationQuestions(part, 'zh-en')).toHaveLength(
        part.length,
      );
      expect(classTranslationQuestions(part, 'en-zh')).toHaveLength(
        part.length,
      );
      expect(classTranslationQuestions(part, 'listen-zh')).toHaveLength(
        part.length,
      );
      expect(classWritingQuestions(part)).toHaveLength(part.length);
      expect(classPronunciationQuestions(part, words)).toHaveLength(
        part.length,
      );
    }
  });
});

it('includes the pronouns, professions, countries and nationalities from lesson 3', () => {
  const lesson = classLessons.find(({ id }) => id === 3)!;
  const words = classTranslationWords(lesson);

  expect(words).toEqual(
    expect.arrayContaining([
      { w: '您', py: 'nín', en: 'you (polite singular)' },
      { w: '律师', py: 'lǜshī', en: 'lawyer' },
      { w: '乌克兰', py: 'Wūkèlán', en: 'Ukraine' },
      { w: '乌克兰人', py: 'Wūkèlán rén', en: 'person from Ukraine' },
    ]),
  );
  expect(new Set(words.map(({ en }) => en)).size).toBe(words.length);
});

it('names every homophone a listening question asks', () => {
  const firstClass = classLessons.find(({ id }) => id === 1)!;
  const questions = classTranslationQuestions(
    classTranslationWords(firstClass),
    'listen-en',
  );
  const they = questions.find(({ hint }) => hint === 'tāmen');
  expect(they?.prompt).toBe('他们、她们、它们');
  expect(they?.item).toBe('他们');
});
