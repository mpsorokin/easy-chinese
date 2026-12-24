import { expect, it } from 'vitest';
import {
  lastCheckAt,
  nextCheckAt,
} from '@/features/word-checks/model/checkTimes.ts';

const at = (day: number, hour: number, minute = 0) =>
  new Date(2026, 11, day, hour, minute).getTime();

it('looks for words at 09:00 every day', () => {
  expect(lastCheckAt(at(24, 8, 59))).toBe(at(23, 9));
  expect(nextCheckAt(at(24, 8, 59))).toBe(at(24, 9));
  expect(lastCheckAt(at(24, 9))).toBe(at(24, 9));
  expect(nextCheckAt(at(24, 9))).toBe(at(25, 9));
});

it('takes a later look by hand, but not one from the future', () => {
  expect(lastCheckAt(at(24, 15), at(24, 14))).toBe(at(24, 14));
  expect(lastCheckAt(at(24, 15), at(23, 14))).toBe(at(24, 9));
  expect(lastCheckAt(at(24, 15), at(25, 14))).toBe(at(24, 9));
});
