// Reading a course lesson from the URL. Kept apart from lessonRoute.ts: it needs every
// course lesson's data, which the topic, radical and copybook pages should not download.
import { useParams } from 'react-router';
import { levelData } from '@/entities/hanzi/@x/course.ts';
import { courseLesson } from '@/entities/course/model/courseLessons.ts';

// '/hsk/:level/lessons/:lesson/…/:part?': the level, the course lesson and the part
// (NaN without one).
export function useCourseParams() {
  const params = useParams();
  return {
    level: levelData(params.level),
    lesson: courseLesson(params.lesson),
    part: Number(params.part),
  };
}
