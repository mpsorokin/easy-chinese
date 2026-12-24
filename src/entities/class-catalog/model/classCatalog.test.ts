import { expect, it } from 'vitest';
import { classLessons } from '@/entities/class-lesson/model/classLessons.ts';
import { classLessonHanzi, latestClassLesson } from './classCatalog.ts';
import { classCatalogCopy } from './classCatalogCopy.ts';

it('has copy and the Chinese label for every class lesson', () => {
  for (const lesson of classLessons) {
    expect(classCatalogCopy[lesson.id], `lesson ${lesson.id}`).toBeTruthy();
    expect(classLessonHanzi(lesson.id)).toBe(lesson.hanzi);
  }
});

it('picks the newest class lesson', () => {
  const last = classLessons.at(-1)!;
  expect(latestClassLesson()).toMatchObject({
    id: last.id,
    hanzi: last.hanzi,
  });
});
