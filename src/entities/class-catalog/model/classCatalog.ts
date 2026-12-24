import { chineseNumber } from '@/shared/lib/index.ts';
import { classCatalogCopy } from './classCatalogCopy.ts';

// A class lesson's Chinese label, as its notes open: 8 → 第八课.
export const classLessonHanzi = (id: number) => `第${chineseNumber(id)}课`;

// The newest class: the highest lesson number with catalog copy. The copy is a few lines
// per lesson, so the home page can show it without loading the class notes themselves.
export function latestClassLesson() {
  const id = Math.max(...Object.keys(classCatalogCopy).map(Number));
  const copy = classCatalogCopy[id];
  return copy && { id, hanzi: classLessonHanzi(id), ...copy };
}
