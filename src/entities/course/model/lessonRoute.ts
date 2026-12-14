// Hooks shared by the HSK pages: reading the level or topic from the URL, and where a
// copybook opens. Pages redirect themselves when a value is missing. No lesson data here:
// the course lessons load only with the pages that read them (courseRoute.ts).
import { useParams } from 'react-router';
import { levelData } from '@/entities/hanzi/@x/course.ts';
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

// The character a lesson's copybook opens at: the first one not written yet.
export const copybookStart = (
  progress: Progress,
  chars: readonly string[],
): string | undefined => chars.find((c) => !progress.chars[c]) ?? chars[0];
