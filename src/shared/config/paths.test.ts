import { describe, expect, it } from 'vitest';
import { fromJourney, isTranslationDirection } from '@/shared/config/paths.ts';

describe('fromJourney', () => {
  it('is true only when the page was opened from the journey map', () => {
    expect(fromJourney('from=journey')).toBe(true);
    expect(fromJourney('?from=journey')).toBe(true);
    expect(fromJourney('from=home')).toBe(false);
    expect(fromJourney('')).toBe(false);
  });
});

describe('isTranslationDirection', () => {
  it('accepts the practice directions', () => {
    expect(isTranslationDirection('zh-en')).toBe(true);
    expect(isTranslationDirection('en-zh')).toBe(true);
    expect(isTranslationDirection('listen-zh')).toBe(true);
    expect(isTranslationDirection('listen-en')).toBe(true);
    expect(isTranslationDirection('zh')).toBe(false);
    expect(isTranslationDirection(1)).toBe(false);
  });
});
