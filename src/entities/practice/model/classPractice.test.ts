import { describe, expect, it } from 'vitest';
import {
  classPracticeKey,
  emptyProgress,
  normalizeProgress,
} from './progress.ts';
import { classPracticeStars } from './progressQueries.ts';
import { recordClassPractice } from './progressUpdates.ts';

describe('class practice ratings', () => {
  it('calculates five-star scores from correct answers', () => {
    expect(classPracticeStars(0, 10)).toBe(0);
    expect(classPracticeStars(6, 10)).toBe(3);
    expect(classPracticeStars(10, 10)).toBe(5);
  });

  it('keeps the best result separately for each direction and part after reload', () => {
    const first = classPracticeKey(4, 'zh-en', 1);
    const second = classPracticeKey(4, 'zh-en', 2);
    const audio = classPracticeKey(4, 'listen-en', 1);
    let progress = recordClassPractice(emptyProgress(), first, 5);
    progress = recordClassPractice(progress, first, 2);
    progress = recordClassPractice(progress, second, 3);
    progress = recordClassPractice(progress, audio, 0);
    expect(
      normalizeProgress(JSON.parse(JSON.stringify(progress)))?.classPractice,
    ).toEqual({ [first]: 5, [second]: 3, [audio]: 0 });
  });
});
