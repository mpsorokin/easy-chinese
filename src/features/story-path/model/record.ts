// Saves what happens on Story Path. The answers count as the day's practice, like those of a
// class or a story; medals, reviews and mistakes of the other sections are left alone.
import {
  announceFinished,
  logActivity,
  saveQuizAnswer,
  updateProgress,
} from '@/entities/practice/index.ts';
import type { Question } from '@/entities/exercise/index.ts';
import {
  chapterView,
  recordOutcome,
  recordPlace,
  settleChapter,
  stepOfTask,
  storyPathValue,
  type ChapterTasks,
  type Outcome,
  type PathChapter,
  type StoryPathProgress,
} from '@/entities/story-path/index.ts';

export const openStep = (chapter: PathChapter, step: string) => {
  storyPathValue.update((path) =>
    recordPlace(path, chapter.id, step, Date.now()),
  );
};

const isSealed = (chapter: PathChapter) =>
  chapterView(chapter, storyPathValue.get()).sealedAt !== undefined;

// Marks the step as passed once each of its tasks has an answer.
const settleStep = (
  path: StoryPathProgress,
  chapter: PathChapter,
  tasks: ChapterTasks,
  step: string,
  at: number,
) => {
  const answered = path[chapter.id]?.tasks ?? {};
  const passed = (tasks[step] ?? []).every(({ id }) => answered[id]);
  return settleChapter(path, chapter, at, passed ? step : undefined);
};

// Whether the last answer earned the seal.
export function savePathAnswer(
  chapter: PathChapter,
  tasks: ChapterTasks,
  task: string,
  outcome: Outcome,
  question?: Question,
): boolean {
  const now = Date.now();
  const before = isSealed(chapter);
  storyPathValue.update((path) =>
    settleStep(
      recordOutcome(path, chapter.id, task, outcome, now),
      chapter,
      tasks,
      stepOfTask(task),
      now,
    ),
  );
  if (question)
    saveQuizAnswer(
      question,
      undefined,
      outcome === 'wrong' ? 'wrong' : 'right',
      'daily',
    );
  else updateProgress((p) => logActivity(p, now, { answers: 1 }));
  return !before && isSealed(chapter);
}

// The round is over: the account can have it now. The tasks of `step` may have been answered on
// two devices, and then it is passed only here. Whether that earned the seal.
export function finishPathRound(
  chapter: PathChapter,
  tasks: ChapterTasks,
  step: string | undefined,
): boolean {
  const before = isSealed(chapter);
  if (step !== undefined)
    storyPathValue.update((path) =>
      settleStep(path, chapter, tasks, step, Date.now()),
    );
  announceFinished('round');
  return !before && isSealed(chapter);
}
