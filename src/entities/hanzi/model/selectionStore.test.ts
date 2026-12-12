import { describe, expect, it } from 'vitest';
import { hskSelectionKey } from '@/entities/hanzi/model/selectionStore.ts';

describe('hskSelectionKey', () => {
  it('keeps HSK 1 print selection on the original key', () => {
    expect(hskSelectionKey('1', false)).toBe('hskSelection');
    expect(hskSelectionKey('2', false)).toBe('hskSelection:2');
  });

  it('keeps the write tool apart from print', () => {
    expect(hskSelectionKey('1', true)).toBe('hskWritingSelection:1');
    expect(hskSelectionKey('3', true)).toBe('hskWritingSelection:3');
  });
});
