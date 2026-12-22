import type { ClassLesson } from '@/entities/class-lesson/model/classLessons.ts';

const BOLD_HAN = /^\*\*(\p{Script=Han}+)\*\*$/u;

// The words of a lesson's vocabulary tables (bold characters of the hanzi column) row by row,
// with their pinyin, if the table has any. A word can come more than once.
export function vocabularyRows({
  sections,
}: ClassLesson): { w: string; py?: string }[] {
  return sections
    .filter(({ kind }) => kind === 'vocabulary')
    .flatMap(({ blocks }) => blocks)
    .flatMap((block) => {
      if (block.type !== 'table') return [];
      const { columns, rows } = block.table;
      const [hanzi, pinyin] = [
        columns.indexOf('hanzi'),
        columns.indexOf('pinyin'),
      ];
      return rows.flatMap((row) => {
        const w = BOLD_HAN.exec(row[hanzi] ?? '')?.[1];
        return w ? [{ w, py: row[pinyin] }] : [];
      });
    });
}
