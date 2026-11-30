// Every lesson of the "Lessons" tab, in order. Kept apart from courseLessons.ts, so the
// build script (scripts/build-data.ts) can read the lessons without the app's data modules.
import type { CourseLesson } from '@/entities/course/model/courseTypes.ts';
import { lesson1 } from '../data/lesson1.ts';
import { lesson2 } from '../data/lesson2.ts';
import { lesson3 } from '../data/lesson3.ts';
import { lesson4 } from '../data/lesson4.ts';
import { lesson5 } from '../data/lesson5.ts';
import { lesson6 } from '../data/lesson6.ts';
import { lesson7 } from '../data/lesson7.ts';

export const COURSE_LESSONS: readonly CourseLesson[] = [
  lesson1,
  lesson2,
  lesson3,
  lesson4,
  lesson5,
  lesson6,
  lesson7,
];
