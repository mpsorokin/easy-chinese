import { expect, it } from 'vitest';
import { pathChapters } from '@/entities/story-path/model/chapters.ts';
import {
  chapterView,
  currentChapter,
  helpedQueue,
  mergeStoryPath,
  normalizeStoryPath,
  recordOutcome,
  recordPlace,
  reviewQueue,
  settleChapter,
  type Outcome,
  type StoryPathProgress,
} from '@/entities/story-path/model/pathProgress.ts';
import { pathSummary } from '@/entities/story-path/model/pathSummary.ts';

const chapter = pathChapters.at(-1)!;
const ids = chapter.steps.map(({ id }) => id);

// Passes a step with one task.
const pass = (
  path: StoryPathProgress,
  step: string,
  at: number,
  outcome: Outcome = 'right',
) =>
  settleChapter(
    recordOutcome(path, chapter.id, `${step}/a`, outcome, at),
    chapter,
    at,
    step,
  );
const passAll = (path: StoryPathProgress = {}, steps = ids) =>
  steps.reduce((saved, step, index) => pass(saved, step, 10 + index), path);

it('opens the steps one after another', () => {
  const states = (path: StoryPathProgress) =>
    chapterView(chapter, path).steps.map(({ state }) => state);
  expect(states({})).toEqual(['current', ...Array(7).fill('locked')]);
  expect(states(pass({}, ids[0]!, 1)).slice(0, 3)).toEqual([
    'done',
    'current',
    'locked',
  ]);
});

it('goes on after a mistake, keeps the first answer and queues the task', () => {
  const missed = pass({}, ids[0]!, 1, 'wrong');
  const view = chapterView(chapter, missed);
  expect(view).toMatchObject({ state: 'review', done: 1, review: 1 });
  expect(view.next).toBe(ids[1]);
  expect(view.steps[0]).toMatchObject({ state: 'review', review: 1 });

  const fixed = recordOutcome(missed, chapter.id, `${ids[0]}/a`, 'helped', 2);
  expect(reviewQueue(fixed[chapter.id])).toEqual([]);
  expect(fixed[chapter.id]?.tasks[`${ids[0]}/a`]).toEqual({
    first: 'wrong',
    at: 1,
    last: 'helped',
    lastAt: 2,
    tries: 2,
  });
});

it('gives the seal once: with every step passed and nothing left to repeat', () => {
  const missed = passAll(pass({}, ids[0]!, 1, 'wrong'), ids.slice(1));
  expect(chapterView(chapter, missed)).toMatchObject({
    completed: true,
    state: 'review',
    sealedAt: undefined,
  });

  const sealed = pass(missed, ids[0]!, 50);
  expect(sealed[chapter.id]?.seal).toBe(50);
  // Repeated, even with a new mistake, it stays the same seal.
  const again = pass(pass(sealed, ids[1]!, 60, 'wrong'), ids[1]!, 70);
  expect(again[chapter.id]?.seal).toBe(50);
  expect(pathSummary(again).seals).toBe(1);
});

it('merges devices whatever the order, and the same progress only once', () => {
  const a = passAll({}, ids.slice(0, 4));
  const b = recordPlace(passAll({}, ids.slice(3)), chapter.id, 'role', 99);
  const merged = mergeStoryPath(a, b);
  expect(mergeStoryPath(b, a)).toEqual(merged);
  expect(mergeStoryPath(merged, a)).toEqual(merged);
  expect(mergeStoryPath(merged, merged)).toEqual(merged);
  expect(merged[chapter.id]?.step).toBe('role');
  // Each had passed a part; together the chapter is finished.
  expect(chapterView(chapter, merged).state).toBe('sealed');
});

it('continues the chapter practised last, else the first without a seal', () => {
  expect(currentChapter(pathChapters, {})?.id).toBe('lesson-1');
  const third = recordPlace({}, 'lesson-3', 'vocabulary', 5);
  expect(currentChapter(pathChapters, third)?.id).toBe('lesson-3');
  expect(
    currentChapter(pathChapters, recordPlace(third, 'lesson-9', 'plot', 6))?.id,
  ).toBe('lesson-9');
  expect(currentChapter(pathChapters, passAll())?.id).toBe('lesson-1');
});

it('keeps what is valid of damaged progress', () => {
  const good = passAll();
  expect(normalizeStoryPath(JSON.parse(JSON.stringify(good)))).toEqual(good);
  expect(normalizeStoryPath(undefined)).toEqual({});
  expect(
    normalizeStoryPath({
      'Bad key!': good[chapter.id],
      'lesson-1': { at: 'x' },
      'lesson-2': {
        at: 3,
        steps: { plot: 'no' },
        tasks: { 'plot/a': { first: 'right' } },
        seal: -1,
      },
    }),
  ).toEqual({ 'lesson-2': { at: 3, steps: {}, tasks: {} } });
});

it('keeps a seal that two devices have earned together, whatever comes after', () => {
  const [one, two] = [`${ids[0]}/a`, `${ids[1]}/a`];
  const missed = passAll(
    pass(pass({}, ids[0]!, 1, 'wrong'), ids[1]!, 2, 'wrong'),
    ids.slice(2),
  );
  // Each device puts one of the two mistakes right.
  const here = recordOutcome(missed, chapter.id, one, 'right', 50);
  const there = recordOutcome(missed, chapter.id, two, 'right', 60);
  expect(chapterView(chapter, here).sealedAt).toBeUndefined();
  const merged = mergeStoryPath(here, there);
  expect(merged[chapter.id]?.seal).toBe(60);
  expect(mergeStoryPath(there, here)).toEqual(merged);
  expect(mergeStoryPath(merged, there)).toEqual(merged);

  const later = recordOutcome(merged, chapter.id, one, 'wrong', 70);
  expect(chapterView(chapter, later)).toMatchObject({
    sealedAt: 60,
    review: 1,
  });
  const fixed = settleChapter(
    recordOutcome(later, chapter.id, one, 'right', 80),
    chapter,
    80,
  );
  expect(fixed[chapter.id]?.seal).toBe(60);
});

it('keeps tasks done with help for more practice, without holding the seal back', () => {
  const path = passAll(pass({}, ids[0]!, 1, 'helped'), ids.slice(1));
  expect(helpedQueue(path[chapter.id])).toEqual([`${ids[0]}/a`]);
  expect(chapterView(chapter, path)).toMatchObject({
    state: 'sealed',
    helped: 1,
    review: 0,
  });
  const alone = recordOutcome(path, chapter.id, `${ids[0]}/a`, 'right', 99);
  expect(helpedQueue(alone[chapter.id])).toEqual([]);
});
