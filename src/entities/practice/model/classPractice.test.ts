import { describe, expect, it } from 'vitest';
import { practiceKey, emptyProgress, normalizeProgress } from './progress.ts';
import { classPracticeStars } from './progressQueries.ts';
import { recordPractice } from './progressUpdates.ts';

describe('class practice ratings', () => {
  it('calculates five-star scores from correct answers', () => {
    expect(classPracticeStars(0, 10)).toBe(0);
    expect(classPracticeStars(1, 10)).toBe(1);
    expect(classPracticeStars(6, 10)).toBe(3);
    expect(classPracticeStars(73, 100)).toBe(3);
    expect(classPracticeStars(74, 100)).toBe(4);
    expect(classPracticeStars(98, 100)).toBe(4);
    expect(classPracticeStars(99, 100)).toBe(5);
    expect(classPracticeStars(10, 10)).toBe(5);
    // One mistake is not enough for five stars when most of a tiny round is wrong.
    expect(classPracticeStars(0, 1)).toBe(0);
    expect(classPracticeStars(1, 2)).toBe(3);
    expect(classPracticeStars(0, 0)).toBe(0);
  });

  it('keeps the best result separately for each direction and part after reload', () => {
    const first = practiceKey(4, 'zh-en', 1);
    const second = practiceKey(4, 'zh-en', 2);
    const audio = practiceKey(4, 'listen-en', 1);
    let progress = recordPractice(emptyProgress(), 'class', first, 5);
    progress = recordPractice(progress, 'class', first, 2);
    progress = recordPractice(progress, 'class', second, 3);
    progress = recordPractice(progress, 'class', audio, 0);
    expect(
      normalizeProgress(JSON.parse(JSON.stringify(progress)))?.classPractice,
    ).toEqual({ [first]: 5, [second]: 3, [audio]: 0 });
  });
});
