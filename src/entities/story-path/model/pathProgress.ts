// What the learner has done on Story Path. Pure data: every change returns a new value.
//
// A task keeps its first answer apart from the last one, so a corrected mistake does not
// rewrite how it went at first. The review queue is not stored: a task waits there while its
// last answer is 'wrong', so an import or a sync cannot add it twice.
import {
  pathChapter,
  type PathChapter,
} from '@/entities/story-path/model/chapters.ts';
import { isCount, isRecord, isTime, mergeRecords } from '@/shared/lib/index.ts';

// 'helped': right after a hint, or "I needed help" where the learner judges the answer.
export const OUTCOMES = ['right', 'helped', 'wrong'] as const;
export type Outcome = (typeof OUTCOMES)[number];

export type TaskResult = {
  first: Outcome;
  at: number; // of the first answer
  last: Outcome;
  lastAt: number;
  tries: number;
};

export type ChapterProgress = {
  at: number; // when the chapter was last practised: the newest one is the active chapter
  step?: string; // the step opened last
  steps: Record<string, number>; // when each step was first passed
  tasks: Record<string, TaskResult>; // by the id of the task
  seal?: number; // when the award was received; it is never taken back
};

// By the id of the chapter.
export type StoryPathProgress = Record<string, ChapterProgress>;

const CHAPTER = /^[a-z0-9-]{1,40}$/;
const isKey = (key: string) => key.length <= 80;
const isOutcome = (x: unknown): x is Outcome =>
  OUTCOMES.some((outcome) => outcome === x);

const isResult = (x: unknown): x is TaskResult =>
  isRecord(x) &&
  isOutcome(x.first) &&
  isOutcome(x.last) &&
  isTime(x.at) &&
  isTime(x.lastAt) &&
  isCount(x.tries) &&
  x.tries > 0;

const kept = <T>(raw: unknown, is: (x: unknown) => x is T): Record<string, T> =>
  Object.fromEntries(
    Object.entries(isRecord(raw) ? raw : {}).filter(
      (entry): entry is [string, T] => isKey(entry[0]) && is(entry[1]),
    ),
  );

export const normalizeStoryPath = (raw: unknown): StoryPathProgress =>
  Object.fromEntries(
    Object.entries(isRecord(raw) ? raw : {}).flatMap(([id, chapter]) => {
      if (!CHAPTER.test(id) || !isRecord(chapter) || !isTime(chapter.at))
        return [];
      return [
        [
          id,
          {
            at: chapter.at,
            ...(typeof chapter.step === 'string' &&
              isKey(chapter.step) && { step: chapter.step }),
            steps: kept(chapter.steps, isTime),
            tasks: kept(chapter.tasks, isResult),
            ...(isTime(chapter.seal) && { seal: chapter.seal }),
          },
        ],
      ];
    }),
  );

const earliest = (a: number | undefined, b: number | undefined) =>
  a === undefined ? b : b === undefined ? a : Math.min(a, b);

const mergeResult = (a: TaskResult, b: TaskResult): TaskResult => {
  const first = b.at < a.at ? b : a;
  const last = b.lastAt > a.lastAt ? b : a;
  return {
    first: first.first,
    at: first.at,
    last: last.last,
    lastAt: last.lastAt,
    // The two may have counted the same answers, so they are not added up.
    tries: Math.max(a.tries, b.tries),
  };
};

const mergeChapter = (
  a: ChapterProgress,
  b: ChapterProgress,
): ChapterProgress => {
  const newest = b.at > a.at ? b : a;
  const seal = earliest(a.seal, b.seal);
  return {
    at: newest.at,
    ...(newest.step !== undefined && { step: newest.step }),
    steps: mergeRecords(a.steps, b.steps, Math.min),
    tasks: mergeRecords(a.tasks, b.tasks, mergeResult),
    ...(seal !== undefined && { seal }),
  };
};

const chapterOf = (path: StoryPathProgress, chapter: string) =>
  path[chapter] ?? { at: 0, steps: {}, tasks: {} };

// Tasks whose last answer was `outcome`, the oldest first.
const tasksWith = (chapter: ChapterProgress | undefined, outcome: Outcome) =>
  Object.entries(chapter?.tasks ?? {})
    .filter(([, { last }]) => last === outcome)
    .sort(([, a], [, b]) => a.lastAt - b.lastAt)
    .map(([id]) => id);

// The tasks waiting for another try. They keep the seal back.
export const reviewQueue = (chapter: ChapterProgress | undefined) =>
  tasksWith(chapter, 'wrong');

// The tasks that worked out only with help: worth another go, but nothing waits for them.
export const helpedQueue = (chapter: ChapterProgress | undefined) =>
  tasksWith(chapter, 'helped');

const stepsDone = (chapter: PathChapter, saved: ChapterProgress | undefined) =>
  chapter.steps.filter(({ id }) => saved?.steps[id] !== undefined).length;

// Every step is passed and nothing waits for a review.
const deservesSeal = (chapter: PathChapter, saved: ChapterProgress) =>
  stepsDone(chapter, saved) === chapter.steps.length &&
  !reviewQueue(saved).length;

// Two devices may each have done a part of a chapter: together they earned the seal, though
// no answer was there to give it. It is dated by the last of their answers, so every device
// comes to the same date.
function sealTogether(id: string, saved: ChapterProgress): ChapterProgress {
  const chapter = pathChapter(id);
  return !chapter || saved.seal !== undefined || !deservesSeal(chapter, saved)
    ? saved
    : {
        ...saved,
        seal: Math.max(
          ...Object.values(saved.steps),
          ...Object.values(saved.tasks).map(({ lastAt }) => lastAt),
        ),
      };
}

// Merging the same progress again changes nothing. A seal that the merged progress has earned
// is stored at once: the next mistake would leave no trace of it.
export const mergeStoryPath = (
  a: StoryPathProgress,
  b: StoryPathProgress,
): StoryPathProgress =>
  Object.fromEntries(
    Object.entries(mergeRecords(a, b, mergeChapter)).map(([id, saved]) => [
      id,
      sealTogether(id, saved),
    ]),
  );

export const recordPlace = (
  path: StoryPathProgress,
  chapter: string,
  step: string,
  at: number,
): StoryPathProgress => ({
  ...path,
  [chapter]: { ...chapterOf(path, chapter), step, at },
});

export function recordOutcome(
  path: StoryPathProgress,
  chapter: string,
  task: string,
  outcome: Outcome,
  at: number,
): StoryPathProgress {
  const saved = sealTogether(chapter, chapterOf(path, chapter));
  const before = saved.tasks[task];
  return {
    ...path,
    [chapter]: {
      ...saved,
      at,
      tasks: {
        ...saved.tasks,
        [task]: {
          first: before?.first ?? outcome,
          at: before?.at ?? at,
          last: outcome,
          lastAt: at,
          tries: (before?.tries ?? 0) + 1,
        },
      },
    },
  };
}

// Marks a passed step, and gives the seal once every step is passed and nothing waits for a
// review. Both keep their first date, so repeating a chapter never earns them twice.
export function settleChapter(
  path: StoryPathProgress,
  chapter: PathChapter,
  at: number,
  step?: string,
): StoryPathProgress {
  const saved = chapterOf(path, chapter.id);
  const steps =
    step === undefined || saved.steps[step] !== undefined
      ? saved.steps
      : { ...saved.steps, [step]: at };
  const next = { ...saved, steps };
  const sealed = next.seal ?? (deservesSeal(chapter, next) ? at : undefined);
  if (steps === saved.steps && sealed === saved.seal) return path;
  return {
    ...path,
    [chapter.id]: { ...next, ...(sealed !== undefined && { seal: sealed }) },
  };
}

export type StepState = 'locked' | 'current' | 'done' | 'review';
export type ChapterState = 'new' | 'started' | 'review' | 'sealed';

export type ChapterView = {
  chapter: PathChapter;
  state: ChapterState;
  done: number;
  total: number;
  completed: boolean; // every step passed, with or without mistakes left
  review: number; // tasks waiting for another try
  helped: number; // tasks to do once more without help
  sealedAt: number | undefined;
  steps: { id: string; state: StepState; review: number }[];
  next: string | undefined; // the first step not passed yet
};

// 'plot/anna-from' belongs to the step 'plot'.
export const stepOfTask = (task: string) => task.slice(0, task.indexOf('/'));

export function chapterView(
  chapter: PathChapter,
  path: StoryPathProgress,
): ChapterView {
  const saved = path[chapter.id];
  const queue = reviewQueue(saved);
  const done = stepsDone(chapter, saved);
  const total = chapter.steps.length;
  const next = chapter.steps.find(({ id }) => saved?.steps[id] === undefined);
  const sealedAt = saved && sealTogether(chapter.id, saved).seal;
  return {
    chapter,
    state:
      sealedAt !== undefined
        ? 'sealed'
        : queue.length
          ? 'review'
          : saved
            ? 'started'
            : 'new',
    done,
    total,
    completed: done === total,
    review: queue.length,
    helped: helpedQueue(saved).length,
    sealedAt,
    steps: chapter.steps.map(({ id }) => {
      const review = queue.filter((task) => stepOfTask(task) === id).length;
      return {
        id,
        review,
        state:
          saved?.steps[id] === undefined
            ? id === next?.id
              ? 'current'
              : 'locked'
            : review
              ? 'review'
              : 'done',
      };
    }),
    next: next?.id,
  };
}

// The chapter practised last and not finished, else the first one without a seal.
export function currentChapter(
  chapters: readonly PathChapter[],
  path: StoryPathProgress,
): PathChapter | undefined {
  const open = chapters.filter(
    (chapter) => chapterView(chapter, path).sealedAt === undefined,
  );
  const started = open
    .filter(({ id }) => path[id])
    .sort((a, b) => path[b.id]!.at - path[a.id]!.at);
  return started[0] ?? open[0];
}
