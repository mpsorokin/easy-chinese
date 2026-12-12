import { classCatalogCopy } from './classCatalogCopy.ts';

const DIGITS = '零一二三四五六七八九';

// 1–99 in Chinese numerals: 8 → 八, 10 → 十, 12 → 十二, 20 → 二十, 21 → 二十一.
export function chineseNumber(n: number): string {
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  if (!tens) return DIGITS[ones] ?? '';
  return `${tens > 1 ? DIGITS[tens] : ''}十${ones ? DIGITS[ones] : ''}`;
}

// A class lesson's Chinese label, as its notes open: 8 → 第八课.
export const classLessonHanzi = (id: number) => `第${chineseNumber(id)}课`;

// The newest class: the highest lesson number with catalog copy. The copy is a few lines
// per lesson, so the home page can show it without loading the class notes themselves.
export function latestClassLesson() {
  const id = Math.max(...Object.keys(classCatalogCopy).map(Number));
  const copy = classCatalogCopy[id];
  return copy && { id, hanzi: classLessonHanzi(id), ...copy };
}
