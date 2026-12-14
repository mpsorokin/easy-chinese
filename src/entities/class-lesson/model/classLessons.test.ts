import { describe, expect, it } from 'vitest';
import { classTranslationWords } from '@/entities/class-lesson/model/classTranslation.ts';
import { classSummary } from '@/entities/class-lesson/lib/classSummary.ts';
import {
  classLessons,
  loadClassLesson,
  parseClassContent,
  parseClassLesson,
  type ClassBlock,
} from '@/entities/class-lesson/model/classLessons.ts';

const NOTES = `# 第一课 · Dì yī kè · Урок 1

## 你好！ Приветствие

Вступление с **你好**.

## 1. Основная лексика

| 汉字 | Pinyin | Перевод | Пример |
| --- | --- | --- | --- |
| **你** | nǐ | ты | **你呢？** · Nǐ ne? · А ты? |

## 2. Грамматика

**Кто + 很 + прилагательное.** Объяснение.

## 3. Упражнения

### Переведи на китайский

1. Привет!
2. Как дела?

### Ответы

| Задание | № | 汉字 | Pinyin |
| --- | --- | --- | --- |
| С русского | 1 | 你好！ | Nǐ hǎo! |
| С русского | 2 | 你好吗？ | Nǐ hǎo ma? |
`;

describe('parseClassLesson', () => {
  const lesson = parseClassLesson(1, NOTES)!;

  it('reads the heading and the topic', () => {
    expect(lesson).toMatchObject({
      id: 1,
      hanzi: '第一课',
      pinyin: 'Dì yī kè',
      label: 'Урок 1',
      chineseTitle: '你好！',
      title: 'Приветствие',
    });
    expect(lesson.intro).toEqual([
      { type: 'paragraph', text: 'Вступление с **你好**.' },
    ]);
  });

  it('numbers the sections and knows their kind', () => {
    expect(
      lesson.sections.map(({ kind, title, anchor }) => [kind, title, anchor]),
    ).toEqual([
      ['vocabulary', 'Основная лексика', 'class-section-1'],
      ['grammar', 'Грамматика', 'class-section-2'],
      ['other', 'Упражнения', 'class-section-3'],
    ]);
  });

  it('marks the columns of a table', () => {
    const [table] = lesson.sections[0]!.blocks;
    expect(table).toMatchObject({
      type: 'table',
      table: {
        label: 'Основная лексика',
        columns: ['hanzi', 'pinyin', 'text', 'example'],
        phrases: true,
        rows: [['**你**', 'nǐ', 'ты', '**你呢？** · Nǐ ne? · А ты?']],
      },
    });
  });

  it('finds grammar rules only in the grammar section', () => {
    expect(lesson.sections[1]!.blocks).toEqual([
      { type: 'rule', rule: 'Кто + 很 + прилагательное.', text: 'Объяснение.' },
    ]);
    expect(
      parseClassContent('**Кто + 很 + прилагательное.** Объяснение.')[0],
    ).toMatchObject({ type: 'paragraph' });
  });

  it('puts each answer after its exercise list', () => {
    const blocks = lesson.sections[2]!.blocks;
    expect(blocks.map(({ type }) => type)).toEqual(['heading', 'numbered']);
    expect(blocks[1]).toMatchObject({
      items: ['Привет!', 'Как дела?'],
      answers: {
        headers: ['№', '汉字', 'Pinyin'],
        rows: [
          ['1', '你好！', 'Nǐ hǎo!'],
          ['2', '你好吗？', 'Nǐ hǎo ma?'],
        ],
      },
    });
  });

  it('keeps the whole key when the answers do not fit the lists', () => {
    const blocks = parseClassContent(
      NOTES.slice(NOTES.indexOf('### Переведи')).replace('2. Как дела?\n', ''),
    );
    expect(blocks.at(-1)).toMatchObject({ type: 'answers' });
    expect(
      blocks.some(
        (block: ClassBlock) => block.type === 'numbered' && block.answers,
      ),
    ).toBe(false);
  });

  it('skips files without a heading', () => {
    expect(parseClassLesson(1, 'no heading')).toBeUndefined();
  });
});

describe('classLessons', () => {
  it('are sorted by number with unique ids', () => {
    const ids = classLessons.map(({ id }) => id);
    expect(ids).toEqual([...new Set(ids)].sort((a, b) => a - b));
  });

  it('keeps each answer with its exercise list', () => {
    const blocks = parseClassContent(`### Переведи на китайский

1. Привет!
2. Как дела?

### Собери фразы

1. 好 / 你
2. 吗 / 好 / 你

### Ответы

| Задание | № | 汉字 | Pinyin |
| --- | --- | --- | --- |
| С русского | 1 | 你好！ | Nǐ hǎo! |
| С русского | 2 | 你好吗？ | Nǐ hǎo ma? |
| Порядок слов | 1 | 你好 | Nǐ hǎo |
| Порядок слов | 2 | 你好吗 | Nǐ hǎo ma |
`);
    const lists = blocks.filter((block) => block.type === 'numbered');

    expect(lists.map(({ answers }) => answers?.rows.length)).toEqual([2, 2]);
  });
});

describe('class summaries', () => {
  it('keep the heading, topic and vocabulary of the notes only', () => {
    const full = parseClassLesson(1, NOTES)!;
    const summary = parseClassLesson(1, classSummary(NOTES))!;
    expect(summary).toMatchObject({
      hanzi: full.hanzi,
      pinyin: full.pinyin,
      label: full.label,
      title: full.title,
    });
    expect(summary.sections.map(({ kind }) => kind)).toEqual(['vocabulary']);
  });

  it('give every lesson the same words as its full notes', async () => {
    for (const lesson of classLessons) {
      const full = await loadClassLesson(lesson.id);
      expect(full?.title).toBe(lesson.title);
      expect(classTranslationWords(lesson)).toEqual(
        classTranslationWords(full!),
      );
    }
  });

  it('loads a lesson once and nothing for an unknown one', async () => {
    const id = classLessons[0]!.id;
    expect(loadClassLesson(id)).toBe(loadClassLesson(id));
    expect(await loadClassLesson(99_999)).toBeUndefined();
  });
});
