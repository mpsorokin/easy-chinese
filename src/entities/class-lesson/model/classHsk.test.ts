import { describe, expect, it } from 'vitest';
import {
  classLessons,
  parseClassLesson,
} from '@/entities/class-lesson/model/classLessons.ts';
import {
  classHskCoverage,
  classVocabularyWords,
} from '@/entities/class-lesson/model/classHsk.ts';

const lesson = (id: number, rows: string) =>
  parseClassLesson(
    id,
    `# 第一课 · Dì yī kè · Урок ${id}

## 你好！ Приветствие

Вступление.

## 1. Основная лексика

| 汉字 | Pinyin | Перевод |
| --- | --- | --- |
${rows}

## 2. Грамматика

| 汉字 | Pinyin | Перевод |
| --- | --- | --- |
| **他** | tā | он |
`,
  )!;

const first = lesson(
  1,
  `| **你** | nǐ | ты |
| **爱好** | àihào | хобби |
| **乌克兰** | Wūkèlán | Украина |
| **你** | nǐ | ты |
| 不是 | bú shì | не |`,
);
const second = lesson(
  2,
  `| **白色** | báisè | белый |
| **公园** | gōngyuán | парк |`,
);

describe('classVocabularyWords', () => {
  it('takes the bold words of the vocabulary tables once', () => {
    expect(classVocabularyWords(first)).toEqual(['你', '爱好', '乌克兰']);
  });
});

describe('classHskCoverage', () => {
  it('counts the class words found in each HSK list', () => {
    expect(classHskCoverage([first, second])).toEqual({
      words: 5,
      levels: [
        { id: '1', found: 1, total: 300 },
        { id: '2', found: 2, total: 200 },
        { id: '3', found: 1, total: 500 },
      ],
    });
  });

  it('covers the real class lessons', () => {
    const { words, levels } = classHskCoverage(classLessons);
    expect(words).toBe(
      new Set(classLessons.flatMap(classVocabularyWords)).size,
    );
    for (const { found, total } of levels) {
      expect(found).toBeGreaterThan(0);
      expect(found).toBeLessThanOrEqual(total);
    }
  });
});
