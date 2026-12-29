// @vitest-environment jsdom
import { beforeEach, expect, it } from 'vitest';
import {
  recordOutcome,
  storyPathValue,
  type Outcome,
  type PathTask,
} from '@/entities/story-path/index.ts';
import { roundAttempt, saveAttempt } from '@/features/story-path/index.ts';
import {
  openReviewRound,
  openStepRound,
} from '@/pages/story-path/rounds/model/openRound.ts';
import { _resetStoredValues } from '@/shared/lib/storage.ts';

const CHAPTER = 'lesson-1';
const tasks = ['a', 'b', 'c'].map((name): PathTask => ({
  type: 'word',
  id: `vocabulary/${name}`,
  word: name,
  ask: 'zh',
}));
const [a, b, c] = tasks.map(({ id }) => id) as [string, string, string];
const answer = (task: string, outcome: Outcome) =>
  storyPathValue.update((path) =>
    recordOutcome(path, CHAPTER, task, outcome, Date.now()),
  );
const idsOf = (list: readonly PathTask[]) => list.map(({ id }) => id);

beforeEach(() => {
  localStorage.clear();
  _resetStoredValues();
});

it('goes on with a step and counts what was answered in it', () => {
  answer(a, 'wrong');
  saveAttempt(`path:${CHAPTER}:vocabulary`, { results: { [a]: 'wrong' } });
  _resetStoredValues();
  const open = openStepRound(CHAPTER, 'vocabulary', tasks);
  expect(open.attempt.results).toEqual({ [a]: 'wrong' });
  expect(idsOf(open.waiting)).toEqual([b, c]);
});

it('counts the answers of another device in a step not passed yet', () => {
  answer(a, 'wrong');
  const open = openStepRound(CHAPTER, 'vocabulary', tasks);
  expect(open.attempt.results).toEqual({ [a]: 'wrong' });
  expect(idsOf(open.waiting)).toEqual([b, c]);
});

it('leaves out of a saved review what has been put right since', () => {
  for (const id of [a, b, c]) answer(id, 'wrong');
  answer(a, 'right');
  saveAttempt(`path:${CHAPTER}:review`, { results: { [a]: 'right' } });
  answer(b, 'right'); // in the step itself
  const open = openReviewRound('review', CHAPTER, tasks);
  expect(idsOf(open.waiting)).toEqual([c]);
  expect(open.attempt.results).toEqual({ [a]: 'right' });
});

it('begins another review when all that is left was asked in this one', () => {
  answer(a, 'wrong');
  saveAttempt(`path:${CHAPTER}:review`, { results: { [a]: 'wrong' } });
  const open = openReviewRound('review', CHAPTER, tasks);
  expect(idsOf(open.waiting)).toEqual([a]);
  expect(open.attempt.results).toEqual({});
  expect(roundAttempt(open.round)).toBeUndefined();
});

it('practises the tasks done with help apart from the hard ones', () => {
  answer(a, 'helped');
  answer(b, 'wrong');
  expect(idsOf(openReviewRound('practice', CHAPTER, tasks).waiting)).toEqual([
    a,
  ]);
  expect(idsOf(openReviewRound('review', CHAPTER, tasks).waiting)).toEqual([b]);
});
