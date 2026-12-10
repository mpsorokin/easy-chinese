import { describe, expect, it } from 'vitest';
import { OPTIONS } from '@/entities/practice/model/exercises.ts';
import {
  classLessons,
  parseClassLesson,
} from '@/entities/class-lesson/model/classLessons.ts';
import {
  canPracticeClass,
  PART_MAX,
  classMistakeQuestions,
  classTranslationParts,
  classTranslationQuestions,
  classTranslationWords,
  questionWords,
} from '@/entities/class-lesson/model/classTranslation.ts';
import { classWritingQuestions } from '@/entities/class-lesson/model/classWriting.ts';
import { classPronunciationQuestions } from '@/entities/class-lesson/model/classPronunciation.ts';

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

it.each(['zh-en', 'en-zh', 'listen-en'] as const)(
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

  it('keeps up to twenty words in one part', () => {
    expect(sizes(5)).toEqual([5]);
    expect(sizes(18)).toEqual([18]);
    expect(sizes(20)).toEqual([20]);
    expect(sizes(0)).toEqual([0]);
  });

  it('splits a longer list evenly into parts of at most twenty words', () => {
    expect(sizes(21)).toEqual([11, 10]);
    expect(sizes(40)).toEqual([20, 20]);
    expect(sizes(53)).toEqual([18, 18, 17]);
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
    expect(Math.max(...partSizes)).toBeLessThanOrEqual(PART_MAX);
    expect(parts.flat()).toEqual(words);
    // ...and ask every word of a part once (listening merges homophones on purpose).
    for (const part of parts) {
      expect(classTranslationQuestions(part, 'zh-en')).toHaveLength(
        part.length,
      );
      expect(classTranslationQuestions(part, 'en-zh')).toHaveLength(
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

describe('classMistakeQuestions', () => {
  const firstClass = classLessons.find(({ id }) => id === 1)!;
  const all = classTranslationWords(firstClass);

  it('allows hearing the Chinese answer before selecting an English-to-Chinese answer', () => {
    const [question] = classMistakeQuestions(all.slice(0, 1), all, () => 1);
    if (!question || !all[0]) throw new Error('Expected a practice question');
    expect(question.mode).toBe('toWord');
    expect(question.audio).toEqual({ text: all[0].w });
    expect(question.options[question.answer]).toBe(all[0].w);
  });

  it('asks each wrong word once, with wrong options from the whole lesson', () => {
    const wrong = all.slice(0, 2);
    const questions = classMistakeQuestions(wrong, all);
    expect(questions).toHaveLength(2);
    expect(questions.flatMap(({ item }) => questionWords(item)).sort()).toEqual(
      wrong.map(({ w }) => w).sort(),
    );
    for (const q of questions) {
      expect(q.options).toHaveLength(OPTIONS);
      expect(new Set(q.options).size).toBe(OPTIONS);
    }
  });

  it('names every homophone a listening question asks', () => {
    const questions = classTranslationQuestions(all, 'listen-en');
    const they = questions.find(({ hint }) => hint === 'tāmen');
    expect(questionWords(they?.item)).toEqual(['他们', '她们', '它们']);
  });
});
