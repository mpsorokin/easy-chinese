// Lessons of the "Lessons" tab (separate from the themed topics): exercise cards and content.
import { hskEntry } from '@/entities/hanzi/@x/course.ts';
import type { HskChar, HskWord } from '@/shared/content/index.ts';
import type {
  CourseLesson,
  DialogueLine,
} from '@/entities/course/model/courseTypes.ts';
import { COURSE_LESSONS } from '@/entities/course/model/courseContent.ts';
import { toHskWord } from '@/entities/course/model/collectVocabulary.ts';
import {
  isDialogueExercise,
  type CourseExercise,
  type DialogueExercise,
} from '@/entities/course/model/courseExercise.ts';

export {
  exerciseNumber,
  isDialogueExercise,
  type CourseExercise,
  type DialogueExercise,
} from '@/entities/course/model/courseExercise.ts';

// Exercises shown as a list of lines: the dialogues and the vocabulary.
type LinesExercise = DialogueExercise | 'words';

export const isLinesExercise = (x: unknown): x is LinesExercise =>
  x === 'words' || isDialogueExercise(x);

// The vocabulary as lines: a word is one line with its pinyin over the whole word.
export const wordLines = (lesson: CourseLesson): readonly DialogueLine[] =>
  (lesson.words ?? []).map((w) => ({
    segments: [{ t: w.zh, py: w.py }],
    en: w.en,
  }));

// Whether an exercise has content; the rest are shown as "soon". A listed dialogue always
// has its lines (courseLessons.test.ts checks it), so they need not be loaded to know.
export const isExerciseReady = (lesson: CourseLesson, ex: CourseExercise) =>
  isDialogueExercise(ex) || (lesson.words?.length ?? 0) > 0;

// The steps of "Start lesson": every dialogue exercise (not the word list).
export const storySteps = (lesson: CourseLesson): DialogueExercise[] =>
  lesson.exercises.filter(isDialogueExercise);

export const courseLesson = (id: string | undefined) =>
  COURSE_LESSONS.find((l) => String(l.id) === id);

const hskChars = (chars: Iterable<string>): HskChar[] =>
  [...new Set(chars)].flatMap((c) => hskEntry(c) ?? []);

// Lesson data never changes, so derived lists are computed once per lesson.
function cached<V>(compute: (lesson: CourseLesson) => V) {
  const cache = new WeakMap<CourseLesson, V>();
  return (lesson: CourseLesson): V => {
    let v = cache.get(lesson);
    if (v === undefined) cache.set(lesson, (v = compute(lesson)));
    return v;
  };
}

// The lesson's practice parts: its own list, or else one part with every distinct
// character of its vocabulary; none if it has neither. Each part has its HSK readings
// and meanings.
export const courseParts = cached((lesson): HskChar[][] => {
  if (lesson.parts) return lesson.parts.map((part) => hskChars(part));
  const chars = hskChars((lesson.words ?? []).flatMap((w) => [...w.zh]));
  return chars.length > 0 ? [chars] : [];
});

// One part (1-based) of the lesson's practice characters.
export const coursePart = (
  lesson: CourseLesson,
  part: number,
): HskChar[] | undefined => courseParts(lesson)[part - 1];

// Characters practised in the lessons before this one (they count as known).
const knownBefore = cached((lesson): string[] => {
  const at = COURSE_LESSONS.indexOf(lesson);
  return COURSE_LESSONS.slice(0, Math.max(0, at)).flatMap((l) =>
    courseParts(l).flatMap((p) => p.map((e) => e.c)),
  );
});

// Multi-character vocabulary entries for a part's word quizzes: each word of the lesson
// goes to the first part by which all its characters are known (from this lesson's parts
// so far or from earlier lessons), so a word made only of older characters is in part 1.
export function courseWords(lesson: CourseLesson, part: number): HskWord[] {
  const parts = courseParts(lesson).map((p) => p.map((e) => e.c));
  const before = knownBefore(lesson);
  const known = new Set([...before, ...parts.slice(0, part).flat()]);
  const knownEarlier = new Set([...before, ...parts.slice(0, part - 1).flat()]);
  return (lesson.words ?? [])
    .filter((w) => {
      const cs = [...w.zh];
      return (
        cs.length > 1 &&
        cs.every((c) => known.has(c)) &&
        (part === 1 || !cs.every((c) => knownEarlier.has(c)))
      );
    })
    .map(toHskWord);
}
