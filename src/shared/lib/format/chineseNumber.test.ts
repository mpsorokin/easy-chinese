import { expect, it } from 'vitest';
import { chineseNumber } from './chineseNumber.ts';

it('writes numbers up to 99 in Chinese', () => {
  expect([1, 8, 10, 12, 20, 21, 99].map(chineseNumber)).toEqual([
    '一',
    '八',
    '十',
    '十二',
    '二十',
    '二十一',
    '九十九',
  ]);
});
