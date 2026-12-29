// A story opened from a step of Story Path: which lines it is about and where to go back.
import { useSearchParams } from 'react-router';
import { readingStory, storyTextPath } from '@/entities/story/index.ts';
import {
  inRanges,
  pathChapter,
  storyPartOf,
  type LineRange,
  type PathChapter,
  type PathStep,
} from '@/entities/story-path/index.ts';
import { PATH_PARAM, withPathStep } from '@/shared/config/index.ts';

// The story opens at the lines of the step instead of where the learner stopped reading.
const LINES_PARAM = 'lines';

export type PathVisit = {
  chapter: PathChapter;
  step: PathStep;
  lines: readonly LineRange[];
  toLines: boolean;
};

export function usePathVisit(story: string): PathVisit | undefined {
  const [params] = useSearchParams();
  const [chapterId, stepId] = params.get(PATH_PARAM)?.split('/') ?? [];
  const chapter = pathChapter(chapterId);
  const step = chapter?.steps.find(({ id }) => id === stepId);
  if (!chapter || !step) return undefined;
  const part = storyPartOf(chapter, step.kind);
  if (part.story !== story) return undefined;
  return {
    chapter,
    step,
    lines: part.lines,
    toLines: params.has(LINES_PARAM),
  };
}

// Whether the step is about this line, counted from 0.
export const inVisit = ({ lines }: PathVisit, index: number) =>
  inRanges(lines, index + 1);

// The text of the step's story, from its beginning or at the lines of the step.
export function stepStoryPath(
  chapter: PathChapter,
  step: PathStep,
  toLines: boolean,
): string {
  const story = readingStory(storyPartOf(chapter, step.kind).story);
  if (!story) return '/';
  const path = withPathStep(storyTextPath(story), chapter.id, step.id);
  return toLines ? `${path}&${LINES_PARAM}` : path;
}

// '3–5, 8'
export const lineRangesLabel = (ranges: readonly LineRange[]) =>
  ranges.map(([from, to]) => (from === to ? from : `${from}–${to}`)).join(', ');
