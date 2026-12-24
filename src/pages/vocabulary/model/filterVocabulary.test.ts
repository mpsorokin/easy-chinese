import { describe, expect, it } from 'vitest';
import {
  filterVocabulary,
  statusCounts,
} from '@/pages/vocabulary/model/filterVocabulary.ts';

const words = [{ w: '你' }, { w: '好' }, { w: '我' }, { w: '是' }];
const statuses = { 你: 'learning', 好: 'known' } as const;
const written = (w: string) => w === '你' || w === '我';

describe('statusCounts', () => {
  it('counts a word without a status as new', () => {
    expect(statusCounts(words, statuses)).toEqual({
      all: 4,
      new: 2,
      learning: 1,
      known: 1,
      check1: 0,
      check2: 0,
      mastered: 0,
    });
  });
});

describe('filterVocabulary', () => {
  const run = (
    status: 'all' | 'new' | 'learning' | 'known',
    practice: 'any' | 'written' | 'unwritten',
    matches = words,
  ) => filterVocabulary(matches, { statuses, status, practice, written });

  it('narrows by practice, then by status', () => {
    expect(run('all', 'any').results).toEqual(words);
    expect(run('all', 'written').results.map(({ w }) => w)).toEqual([
      '你',
      '我',
    ]);
    expect(run('new', 'written').results.map(({ w }) => w)).toEqual(['我']);
    expect(run('known', 'unwritten').results.map(({ w }) => w)).toEqual(['好']);
  });

  it('tells which filter hides the matches', () => {
    const hiddenByStatus = run('known', 'written');
    expect(hiddenByStatus.results).toEqual([]);
    expect(hiddenByStatus.inOtherStatuses).toBe(true);
    expect(hiddenByStatus.hiddenByPractice).toBe(false);

    const hiddenByPractice = run('all', 'written', [{ w: '好' }]);
    expect(hiddenByPractice.inOtherStatuses).toBe(false);
    expect(hiddenByPractice.hiddenByPractice).toBe(true);

    const noMatches = run('all', 'any', []);
    expect(noMatches.hiddenByPractice).toBe(false);
  });
});
