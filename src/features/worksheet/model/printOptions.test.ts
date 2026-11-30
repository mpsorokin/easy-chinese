import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PRINT_OPTIONS,
  normalizePrintOptions,
  worksheetFileName,
} from '@/features/worksheet/model/printOptions.ts';

describe('normalizePrintOptions', () => {
  it('keeps valid options', () => {
    expect(normalizePrintOptions({ rows: 3, grid: 'mi' })).toEqual({
      rows: 3,
      grid: 'mi',
    });
  });

  it('falls back to defaults for missing or invalid values', () => {
    expect(normalizePrintOptions(undefined)).toEqual(DEFAULT_PRINT_OPTIONS);
    expect(normalizePrintOptions({ rows: 9, grid: 'x' })).toEqual(
      DEFAULT_PRINT_OPTIONS,
    );
    expect(normalizePrintOptions({ rows: '2', grid: 'tian' })).toEqual({
      rows: DEFAULT_PRINT_OPTIONS.rows,
      grid: 'tian',
    });
  });
});

describe('worksheetFileName', () => {
  it('uses the level and the first eight characters', () => {
    expect(
      worksheetFileName(['你', '好', '我', '他', '她', '们', '是', '不', '大']),
    ).toBe('hsk1-worksheet-你好我他她们是不');
    expect(worksheetFileName(['人'], '3')).toBe('hsk3-worksheet-人');
    expect(worksheetFileName([])).toBe('hsk1-worksheet-');
  });
});
