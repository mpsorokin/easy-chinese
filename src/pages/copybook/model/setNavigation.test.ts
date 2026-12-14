import { describe, expect, it } from 'vitest';
import {
  firstOpenIndex,
  nextInSet,
} from '@/pages/copybook/model/setNavigation.ts';

const list = [{ c: '一' }, { c: '二' }, { c: '三' }];

describe('firstOpenIndex', () => {
  it('opens at the first character not written yet, or the first one', () => {
    expect(firstOpenIndex(list, { 一: 3 })).toBe(1);
    expect(firstOpenIndex(list, { 一: 3, 二: 2, 三: 1 })).toBe(0);
  });
});

describe('nextInSet', () => {
  it('moves on to the next character', () => {
    expect(nextInSet(list, 0, false, {})).toEqual({ char: '二' });
  });

  it('goes round a deck', () => {
    expect(nextInSet(list, 2, true, {})).toEqual({ char: '一' });
  });

  it('comes back to a character skipped earlier after the last one', () => {
    expect(nextInSet(list, 2, false, { 一: 3 })).toEqual({ char: '二' });
  });

  it('completes a set whose characters are all written', () => {
    expect(nextInSet(list, 2, false, { 一: 3, 二: 1 })).toEqual({
      complete: true,
      restart: '一',
    });
  });
});
