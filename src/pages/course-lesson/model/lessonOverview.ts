import {
  courseParts,
  courseWords,
  isExerciseReady,
  storySteps,
  type CourseLesson,
} from '@/entities/course/index.ts';
import { availableExercises } from '@/entities/practice/index.ts';

// What a course lesson's page shows, apart from progress: its practice parts with their
// exercises, how many dialogue exercises are ready, and the dialogue step to resume.
export function lessonOverview(lesson: CourseLesson, storedStep?: number) {
  // Practice in short parts, each with the exercises of a topic lesson. A part keeps its
  // number (it is in the links and progress keys) even if an empty part before it is skipped.
  const parts = courseParts(lesson)
    .map((p, i) => {
      const part = i + 1;
      // A part's words are all multi-character (see courseWords).
      const hasWords = courseWords(lesson, part).length > 0;
      return {
        part,
        chars: p.map((c) => c.c),
        exercises: availableExercises({ hasWords, hasMultiWords: hasWords }),
      };
    })
    .filter(({ chars }) => chars.length > 0);

  // A saved step past the end (the dialogues changed since) starts over.
  const steps = storySteps(lesson).length;
  return {
    parts,
    total: lesson.exercises.length,
    available: lesson.exercises.filter((exercise) =>
      isExerciseReady(lesson, exercise),
    ).length,
    steps,
    savedStep:
      storedStep !== undefined && storedStep <= steps ? storedStep : undefined,
  };
}
