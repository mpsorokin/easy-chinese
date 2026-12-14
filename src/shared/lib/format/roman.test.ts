import { expect, it } from 'vitest';
import { romanNumeral } from '@/shared/lib/format/roman.ts';

it('writes numbers as roman numerals', () => {
  expect([1, 2, 3, 4, 9, 14, 40].map(romanNumeral)).toEqual([
    'I',
    'II',
    'III',
    'IV',
    'IX',
    'XIV',
    'XL',
  ]);
});
