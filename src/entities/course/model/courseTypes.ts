// Shapes of the lessons of the "Lessons" tab. Types only, so the lesson data and the
// build script can use them without loading the lesson helpers.
import type {
  CourseExercise,
  DialogueExercise,
} from '@/entities/course/model/courseExercise.ts';

// One piece of a dialogue line: a character with its pinyin, or text without a reading
// (punctuation, Latin letters such as "AI").
export type DialogueSegment = { t: string; py?: string };

export type DialogueLine = { segments: readonly DialogueSegment[]; en: string };

// A vocabulary entry of the "Words" exercise.
export type CourseWord = { zh: string; py: string; en: string };

export type CourseLesson = {
  id: number;
  exercises: readonly CourseExercise[];
  dialogues: Partial<Record<DialogueExercise, readonly DialogueLine[]>>;
  words?: readonly CourseWord[];
  // Card subtitles of this lesson's exercises; without them the shared ones are shown.
  descriptions?: Partial<Record<CourseExercise, string>>;
  // Characters practised in the lesson's exercises (writing and quizzes), split into
  // parts of 8-10 so each round stays short.
  parts?: readonly string[];
};
