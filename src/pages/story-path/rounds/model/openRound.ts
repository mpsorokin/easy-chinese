// Where a round goes on from: what has been answered in it, and what is still to be asked.
import { loadQuiz } from '@/entities/practice/index.ts';
import {
  helpedQueue,
  reviewQueue,
  storyPathValue,
  type Outcome,
  type PathTask,
} from '@/entities/story-path/index.ts';
import {
  clearRound,
  roundAttempt,
  sayPlace,
  type Attempt,
} from '@/features/story-path/index.ts';

export type OpenRound = {
  round: string; // the key it is kept under
  attempt: Attempt; // the answers given so far
  waiting: readonly PathTask[]; // the tasks to ask
};

// Whether a round was left half-way; it goes on from there.
export const isRoundOpen = (round: string) =>
  roundAttempt(round) !== undefined ||
  loadQuiz(round) !== undefined ||
  sayPlace(round) !== undefined;

const waitingIn = (tasks: readonly PathTask[], { results }: Attempt) =>
  tasks.filter(({ id }) => !results[id]);

// All the tasks of a step. One begun on another device asks only the rest, but its result
// counts every task.
export function openStepRound(
  chapter: string,
  step: string,
  tasks: readonly PathTask[],
): OpenRound {
  const round = `path:${chapter}:${step}`;
  const saved = storyPathValue.get()[chapter];
  const before: Record<string, Outcome> = {};
  if (saved?.steps[step] === undefined)
    for (const { id } of tasks) {
      const result = saved?.tasks[id];
      if (result) before[id] = result.first;
    }
  const attempt = roundAttempt(round) ?? { results: before };
  return { round, attempt, waiting: waitingIn(tasks, attempt) };
}

export type ReviewKind = 'review' | 'practice';

const QUEUE = { review: reviewQueue, practice: helpedQueue } as const;

// The tasks of a chapter that wait for a review at this moment, whatever was saved when the
// round was left: some may have been put right in their step or on another device since.
export function openReviewRound(
  kind: ReviewKind,
  chapter: string,
  tasks: readonly PathTask[],
): OpenRound {
  const round = `path:${chapter}:${kind}`;
  const queue = QUEUE[kind](storyPathValue.get()[chapter]).flatMap(
    (id) => tasks.find((task) => task.id === id) ?? [],
  );
  const kept = roundAttempt(round) ?? { results: {} };
  const waiting = waitingIn(queue, kept);
  if (waiting.length || !queue.length) return { round, attempt: kept, waiting };
  // Each of them has been asked in this round and did not work out: another round begins.
  clearRound(round);
  return { round, attempt: { results: {} }, waiting: queue };
}
