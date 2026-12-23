import { describe, expect, it } from 'vitest';
import { fromJourney, isChoiceMode } from '@/shared/config/paths.ts';

describe('fromJourney', () => {
  it('is true only when the page was opened from the journey map', () => {
    expect(fromJourney('from=journey')).toBe(true);
    expect(fromJourney('?from=journey')).toBe(true);
    expect(fromJourney('from=home')).toBe(false);
    expect(fromJourney('')).toBe(false);
  });
});

describe('isChoiceMode', () => {
  it('accepts the rounds that pick an answer', () => {
    expect(isChoiceMode('zh-en')).toBe(true);
    expect(isChoiceMode('en-zh')).toBe(true);
    expect(isChoiceMode('listen-zh')).toBe(true);
    expect(isChoiceMode('listen-en')).toBe(true);
    expect(isChoiceMode('pronunciation')).toBe(true);
    expect(isChoiceMode('write')).toBe(false);
    expect(isChoiceMode('zh')).toBe(false);
    expect(isChoiceMode(1)).toBe(false);
  });
});
