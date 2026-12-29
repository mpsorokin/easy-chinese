// @vitest-environment jsdom
import { beforeEach, expect, it } from 'vitest';
import {
  loadChapterTasks,
  pathChapters,
  recordOutcome,
  storyPathValue,
} from '@/entities/story-path/index.ts';
import {
  emptyProgress,
  progressValue,
  _resetProgressCache,
} from '@/entities/practice/index.ts';
import {
  finishPathRound,
  savePathAnswer,
} from '@/features/story-path/model/record.ts';
import {
  clearRound,
  hintAt,
  roundAttempt,
  saveAttempt,
  saveHint,
  saveReadingPlace,
  readingPlace,
  saveSayPlace,
  sayPlace,
} from '@/features/story-path/model/places.ts';
import { _resetStoredValues } from '@/shared/lib/storage.ts';

const chapter = pathChapters[0]!;

beforeEach(() => {
  localStorage.clear();
  _resetStoredValues();
  _resetProgressCache();
});

it('passes a chapter, gives its seal once and leaves the other sections alone', async () => {
  const tasks = await loadChapterTasks(chapter.id);
  const all = Object.values(tasks).flat();
  const answer = (id: string, outcome: 'right' | 'wrong') =>
    savePathAnswer(chapter, tasks, id, outcome);

  const missed = all[0]!.id;
  const seals = all.map(({ id }) =>
    answer(id, id === missed ? 'wrong' : 'right'),
  );
  expect(seals).not.toContain(true);
  expect(Object.keys(storyPathValue.get()[chapter.id]!.steps)).toHaveLength(8);
  expect(answer(missed, 'right')).toBe(true);
  expect(answer(missed, 'right')).toBe(false);

  // The day counts the answers; nothing else of the progress is there.
  const empty: Record<string, unknown> = emptyProgress();
  const { daily, ...rest } = progressValue.get();
  expect(daily).toBeDefined();
  for (const [field, value] of Object.entries(rest))
    if (!['history', 'unlogged'].includes(field))
      expect(value, field).toEqual(empty[field]);
});

it('keeps places on the device and forgets a finished round', () => {
  saveReadingPlace('my-new-classmate', 4);
  saveSayPlace('path:lesson-1:role', {
    tasks: ['role/a', 'role/b'],
    done: 1,
    text: '你好',
  });
  _resetStoredValues();
  expect(readingPlace('my-new-classmate')).toBe(4);
  expect(sayPlace('path:lesson-1:role')).toMatchObject({ done: 1 });
  saveAttempt('path:lesson-1:role', { results: { 'role/a': 'wrong' } });
  saveHint('path:lesson-1:role', 'role/b');
  clearRound('path:lesson-1:role');
  expect(sayPlace('path:lesson-1:role')).toBeUndefined();
  expect(roundAttempt('path:lesson-1:role')).toBeUndefined();
  expect(hintAt('path:lesson-1:role')).toBeUndefined();
  expect(readingPlace('my-new-classmate')).toBe(4);
});

it('goes back in a story only once it has been read', () => {
  saveReadingPlace('my-new-classmate', 9);
  saveReadingPlace('my-new-classmate', 2);
  expect(readingPlace('my-new-classmate')).toBe(9);
  saveReadingPlace('my-new-classmate', 0);
  expect(readingPlace('my-new-classmate')).toBe(0);
});

it('passes a step whose tasks were answered on two devices', async () => {
  const tasks = await loadChapterTasks(chapter.id);
  const step = chapter.steps[0]!.id;
  for (const { id } of tasks[step]!)
    storyPathValue.update((path) =>
      recordOutcome(path, chapter.id, id, 'right', 5),
    );
  expect(storyPathValue.get()[chapter.id]!.steps).toEqual({});
  expect(finishPathRound(chapter, tasks, step)).toBe(false);
  expect(storyPathValue.get()[chapter.id]!.steps).toHaveProperty(step);
});
