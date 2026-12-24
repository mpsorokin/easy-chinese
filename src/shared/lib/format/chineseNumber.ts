const DIGITS = '零一二三四五六七八九';

// 0–99 in Chinese numerals: 8 → 八, 10 → 十, 12 → 十二, 20 → 二十, 21 → 二十一.
export function chineseNumber(n: number): string {
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  if (!tens) return DIGITS[ones] ?? '';
  return `${tens > 1 ? DIGITS[tens] : ''}十${ones ? DIGITS[ones] : ''}`;
}
