// Where Continue leads: the next step of a chapter, then its hard tasks, then its result.
import { pathChapters } from '@/entities/story-path/model/chapters.ts';
import {
  chapterView,
  currentChapter,
  type ChapterView,
  type StoryPathProgress,
} from '@/entities/story-path/model/pathProgress.ts';
import {
  pathResultPath,
  pathReviewPath,
  pathStepPath,
  storyPathPath,
} from '@/shared/config/index.ts';

export const continueChapterPath = ({ chapter, next, review }: ChapterView) =>
  next !== undefined
    ? pathStepPath(chapter.id, next)
    : review
      ? pathReviewPath(chapter.id)
      : pathResultPath(chapter.id);

export type PathSummary = {
  current: ChapterView | undefined; // none once every chapter has its seal
  to: string;
  seals: number;
  chapters: number;
  stepsDone: number;
  steps: number;
};

export function pathSummary(path: StoryPathProgress): PathSummary {
  const views = pathChapters.map((chapter) => chapterView(chapter, path));
  const active = currentChapter(pathChapters, path);
  const current = active && chapterView(active, path);
  const sum = (of: (view: ChapterView) => number) =>
    views.reduce((total, view) => total + of(view), 0);
  return {
    current,
    to: current ? continueChapterPath(current) : storyPathPath,
    seals: views.filter(({ sealedAt }) => sealedAt !== undefined).length,
    chapters: views.length,
    stepsDone: sum(({ done }) => done),
    steps: sum(({ total }) => total),
  };
}
