import { expect, it } from 'vitest';
import {
  formatDate,
  formatDateTime,
  formatDuration,
  formatWeekday,
  localDate,
} from '@/shared/lib/format/date.ts';

const at = new Date(2026, 11, 16, 14, 5);

it('formats dates in English, day first', () => {
  expect(localDate(at)).toBe('2026-12-16');
  expect(formatDate(at)).toBe('16 Dec 2026');
  expect(formatDateTime(at)).toBe('16 Dec 2026, 14:05');
  expect(formatWeekday('2026-12-16')).toBe('Wed');
});

it('formats durations as mm:ss', () => {
  expect(formatDuration(0)).toBe('00:00');
  expect(formatDuration(307)).toBe('05:07');
  expect(formatDuration(75 * 60 + 30)).toBe('75:30');
});
