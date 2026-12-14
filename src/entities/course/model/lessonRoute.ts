// Hooks shared by the HSK pages: reading the level, topic or course lesson from the URL,
// and where a copybook opens. Pages redirect themselves when a value is missing.
import { useParams } from 'react-router';
import { levelData } from '@/entities/hanzi/@x/course.ts';
import { courseLesson } from '@/entities/course/model/courseLessons.ts';
import type { Progress } from '@/entities/practice/@x/course.ts';

// '/hsk/:level/…': the level, undefined for an unknown id.
export const useLevelParam = () => levelData(useParams().level);

// '/hsk/:level/topics/:lesson/…': the level and its themed topic (with its index).
export function useTopicParams() {
  const params = useParams();
  const level = levelData(params.level);
  const idx = level
    ? level.lessons.findIndex((l) => String(l.id) === params.lesson)
    : -1;
  return { level, idx, lesson: level?.lessons[idx] };
}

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

// The character a lesson's copybook opens at: the first one not written yet.
export const copybookStart = (
  progress: Progress,
  chars: readonly string[],
): string | undefined => chars.find((c) => !progress.chars[c]) ?? chars[0];
