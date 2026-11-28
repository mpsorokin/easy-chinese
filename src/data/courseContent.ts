// Every lesson of the "Lessons" tab, in order. Kept apart from courseLessons.ts, so the
// build script (scripts/build-data.ts) can read the lessons without the app's data modules.
import type { CourseLesson } from '@/data/courseTypes.ts';
import { lesson1 } from './lessons/lesson1.ts';
import { lesson2 } from './lessons/lesson2.ts';
import { lesson3 } from './lessons/lesson3.ts';
import { lesson4 } from './lessons/lesson4.ts';
import { lesson5 } from './lessons/lesson5.ts';
import { lesson6 } from './lessons/lesson6.ts';
import { lesson7 } from './lessons/lesson7.ts';

export const COURSE_LESSONS: readonly CourseLesson[] = [
  lesson1,
  lesson2,
  lesson3,
  lesson4,
  lesson5,
  lesson6,
  lesson7,
];
