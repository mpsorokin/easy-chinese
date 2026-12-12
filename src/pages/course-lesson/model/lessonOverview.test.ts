import { describe, expect, it } from 'vitest';
import {
  COURSE_LESSONS,
  courseParts,
  storySteps,
} from '@/entities/course/index.ts';
import { lessonOverview } from '@/pages/course-lesson/model/lessonOverview.ts';

const lesson = COURSE_LESSONS.find((l) => l.parts?.length)!;

describe('lessonOverview', () => {
  it('numbers the parts from 1 and keeps only parts with characters', () => {
    const { parts } = lessonOverview(lesson);
    expect(parts.length).toBeGreaterThan(0);
    for (const { part, chars, exercises } of parts) {
      expect(chars).toEqual(courseParts(lesson)[part - 1]!.map((c) => c.c));
      expect(chars.length).toBeGreaterThan(0);
      expect(exercises).toContain('write');
    }
  });

  it('skips an empty part but keeps the numbers of the next ones', () => {
    const [first, ...rest] = courseParts(lesson);
    const gapped = { ...lesson, parts: ['', ...lesson.parts!] };
    const parts = lessonOverview(gapped).parts;
    expect(parts[0]?.part).toBe(2);
    expect(parts[0]?.chars).toEqual(first!.map((c) => c.c));
    expect(parts).toHaveLength(rest.length + 1);
  });

  it('resumes a saved step only when it is still in the dialogues', () => {
    const steps = storySteps(lesson).length;
    expect(lessonOverview(lesson, 2).savedStep).toBe(2);
    expect(lessonOverview(lesson, steps + 1).savedStep).toBeUndefined();
    expect(lessonOverview(lesson).savedStep).toBeUndefined();
  });
});
