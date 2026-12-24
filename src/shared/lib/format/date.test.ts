import { expect, it } from 'vitest';
import {
  formatDate,
  formatDateTime,
  formatDuration,
  formatTimeLeft,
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

it('tells the time left in two units', () => {
  const min = 60_000;
  expect(formatTimeLeft(1)).toBe('1 min');
  expect(formatTimeLeft(60 * min)).toBe('1 h');
  expect(formatTimeLeft(245 * min)).toBe('4 h 5 min');
  expect(formatTimeLeft(76 * 60 * min + min)).toBe('3 d 4 h');
  expect(formatTimeLeft(48 * 60 * min)).toBe('2 d');
});
