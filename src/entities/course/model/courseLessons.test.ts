import { describe, expect, it } from 'vitest';
import { COURSE_LESSONS } from '@/entities/course/model/courseContent.ts';
import { loadDialogues } from '@/entities/course/model/courseDialogues.ts';
import {
  courseParts,
  courseWords,
  storySteps,
  wordLines,
} from '@/entities/course/model/courseLessons.ts';
import { hskEntry } from '@/entities/hanzi/model/hsk.ts';

describe('COURSE_LESSONS', () => {
  it('has unique lesson ids', () => {
    const ids = COURSE_LESSONS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  // Each lesson brings its own vocabulary and characters.
  it('repeats no word across lessons', () => {
    const words = COURSE_LESSONS.flatMap((l) =>
      (l.words ?? []).map((w) => w.zh),
    );
    expect(words.filter((w, i) => words.indexOf(w) !== i)).toEqual([]);
  });

  it('repeats no practice character across lessons', () => {
    const chars = COURSE_LESSONS.flatMap((l) => [...(l.parts ?? []).join('')]);
    expect(chars.filter((c, i) => chars.indexOf(c) !== i)).toEqual([]);
  });

  for (const lesson of COURSE_LESSONS) {
    describe(`lesson ${lesson.id}`, () => {
      // A character missing from the HSK data would be dropped silently from its part.
      it('uses only HSK characters in its parts', () => {
        const missing = (lesson.parts ?? [])
          .flatMap((p) => [...p])
          .filter((c) => !hskEntry(c));
        expect(missing).toEqual([]);
      });

      // Own descriptions, when given, must cover every exercise: a missing one would
      // silently fall back to lesson 1's topic.
      it('describes every exercise if it has its own descriptions', () => {
        if (!lesson.descriptions) return;
        for (const ex of lesson.exercises)
          expect(lesson.descriptions[ex]?.trim()).toBeTruthy();
      });

      it('keeps parts short and has words to practise', () => {
        for (const part of lesson.parts ?? [])
          expect([...part].length).toBeLessThanOrEqual(10);
        // A lesson still being written has no "Words" card and no words yet.
        if (lesson.exercises.includes('words'))
          expect(lesson.words?.length).toBeGreaterThan(0);
      });

      // A multi-character word of HSK characters must show up in some part's word quizzes.
      // Lesson 1's parts were chosen by hand and leave out some of its words (老师, 再见).
      it('practises every multi-character word', () => {
        if (lesson.id === 1) return;
        const practised = new Set(
          courseParts(lesson).flatMap((_, i) =>
            courseWords(lesson, i + 1).map((w) => w.w),
          ),
        );
        const missing = (lesson.words ?? [])
          .filter(
            (w) => [...w.zh].length > 1 && [...w.zh].every((c) => hskEntry(c)),
          )
          .filter((w) => !practised.has(w.zh))
          .map((w) => w.zh);
        expect(missing).toEqual([]);
      });

      it('has no empty practice part', () => {
        for (const part of courseParts(lesson))
          expect(part.length).toBeGreaterThan(0);
      });

      // The lesson page calls every listed dialogue ready without loading its lines.
      it('has lines for exactly the dialogues it lists', async () => {
        const dialogues = await loadDialogues(lesson.id);
        expect(Object.keys(dialogues)).toEqual(storySteps(lesson));
        const listed = storySteps(lesson).map((ex) => dialogues[ex] ?? []);
        for (const lines of listed) expect(lines.length).toBeGreaterThan(0);
        for (const line of [...listed.flat(), ...wordLines(lesson)]) {
          expect(line.segments.length).toBeGreaterThan(0);
          expect(line.en.trim()).not.toBe('');
        }
      });
    });
  }
});

it('has no dialogues for an unknown lesson and loads each lesson once', async () => {
  expect(await loadDialogues(99_999)).toEqual({});
  expect(loadDialogues(1)).toBe(loadDialogues(1));
});
