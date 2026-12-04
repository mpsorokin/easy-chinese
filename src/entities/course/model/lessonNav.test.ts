import { describe, expect, it } from 'vitest';
import type { LevelData } from '@/entities/hanzi/model/hsk.ts';
import {
  emptyProgress,
  lessonKey,
} from '@/entities/practice/model/progress.ts';
import {
  recordAttempt,
  recordLesson,
} from '@/entities/practice/model/progressUpdates.ts';
import type { Progress } from '@/entities/practice/model/progress.ts';
import {
  continueIndex,
  lessonsDone,
  normalizeLessonKey,
} from '@/entities/course/model/lessonNav.ts';

const level: LevelData = {
  id: '1',
  chars: [],
  words: [],
  lessons: [
    { id: 1, title: 'People', chars: ['人'] },
    { id: 2, title: 'Size', chars: ['大'] },
  ],
};

const finish = (p: Progress, id: number, char: string) => {
  const next = recordAttempt(p, {
    char,
    mode: 'copybook',
    grade: 2,
    mistakes: 0,
    at: 1,
  });
  return (['meaning', 'pinyin', 'words'] as const).reduce(
    (acc, ex) => recordLesson(acc, lessonKey(level.id, id), ex, 2, 1),
    next,
  );
};

describe('normalizeLessonKey', () => {
  it('keeps a level and lesson number', () => {
    expect(normalizeLessonKey('1:3')).toBe('1:3');
    expect(normalizeLessonKey('7-9:1')).toBe('7-9:1');
  });

  it('drops anything else', () => {
    expect(normalizeLessonKey('1:c1')).toBe('');
    expect(normalizeLessonKey(3)).toBe('');
  });
});

describe('continueIndex', () => {
  it('resumes the last opened lesson while it is unfinished', () => {
    // The first unfinished lesson is index 0, so only the resume branch gives 1.
    expect(continueIndex(level, emptyProgress(), '1:2')).toBe(1);
  });

  it('moves to the first unfinished lesson once the last one is done', () => {
    const p = finish(emptyProgress(), 1, '人');
    expect(continueIndex(level, p, '1:1')).toBe(1);
    expect(continueIndex(level, emptyProgress(), 'nope')).toBe(0);
  });

  it('returns -1 when the whole level is done', () => {
    const p = finish(finish(emptyProgress(), 1, '人'), 2, '大');
    expect(continueIndex(level, p, '1:2')).toBe(-1);
    expect(lessonsDone(level, p)).toBe(2);
    expect(lessonsDone(level, emptyProgress())).toBe(0);
    expect(lessonsDone(level, finish(emptyProgress(), 1, '人'))).toBe(1);
  });
});
