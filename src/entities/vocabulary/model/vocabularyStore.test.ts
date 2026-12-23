// @vitest-environment jsdom
import { beforeEach, expect, it, vi } from 'vitest';

const KEY = 'hanzi:vocabulary';

// The store caches its snapshot per module, so each test loads a fresh copy.
const load = () => import('@/entities/vocabulary/model/vocabularyStore.ts');
const saved = (): unknown => JSON.parse(localStorage.getItem(KEY) ?? 'null');

beforeEach(() => {
  vi.resetModules();
});

it('stores learning and known words and forgets words set back to new', async () => {
  const { setWordStatus } = await load();
  setWordStatus('朋友', 'learning');
  setWordStatus('老师', 'known');
  expect(saved()).toEqual({ 朋友: 'learning', 老师: 'known' });
  setWordStatus('朋友', 'new');
  expect(saved()).toEqual({ 老师: 'known' });
});

it('lets the last change of a word win, a reset included', async () => {
  const { mergeWordMarks, setWordStatus, wordMarksValue } = await load();
  localStorage.setItem(KEY, JSON.stringify({ 老师: 'known', 学生: 'known' }));
  const other = wordMarksValue.get(); // another device, before times were kept
  setWordStatus('老师', 'new');
  const here = wordMarksValue.get();
  expect(here.老师?.status).toBe('new');
  for (const merged of [
    mergeWordMarks(here, other),
    mergeWordMarks(other, here),
  ]) {
    expect(merged).toEqual(here);
    expect(wordMarksValue.set(merged)).toBe(true);
    expect(saved()).toEqual({ 学生: 'known' });
  }
  // Without times the word further along stays.
  const mark = (status: 'learning' | 'known') => ({ 你: { status, at: 0 } });
  expect(mergeWordMarks(mark('learning'), mark('known'))).toEqual(
    mark('known'),
  );
});

it('drops invalid statuses but keeps words missing from the vocabulary', async () => {
  localStorage.setItem(
    KEY,
    JSON.stringify({ 朋友: 'known', 老师: 'new', 学生: 7, 旧词: 'learning' }),
  );
  const { setWordStatus } = await load();
  setWordStatus('中文', 'learning');
  expect(saved()).toEqual({
    朋友: 'known',
    旧词: 'learning',
    中文: 'learning',
  });
});

it.each([null, '[]', '"x"', '{bad json'])(
  'starts empty when the stored value is %s',
  async (raw) => {
    if (raw !== null) localStorage.setItem(KEY, raw);
    const { setWordStatus } = await load();
    setWordStatus('朋友', 'known');
    expect(saved()).toEqual({ 朋友: 'known' });
  },
);

it('raises words to the statuses practice has earned, never back', async () => {
  const { raiseWordStatuses, wordTimesValue } = await load();
  localStorage.setItem(
    KEY,
    JSON.stringify({ 老师: 'known', 学生: 'learning' }),
  );
  raiseWordStatuses(
    new Map([
      ['朋友', { learning: 5 }],
      ['老师', { learning: 9 }],
      ['学生', { learning: 5, known: 9 }],
      ['中文', { learning: 0, known: 0 }],
    ]),
  );
  expect(saved()).toEqual({
    老师: 'known',
    学生: 'known',
    朋友: 'learning',
    中文: 'known',
  });
  // Only a change by hand has a time.
  expect(wordTimesValue.get()).toEqual({});
});

it('leaves a status set by hand until the word is practised again', async () => {
  const { raiseWordStatuses, setWordStatus, wordTimesValue } = await load();
  setWordStatus('朋友', 'new');
  setWordStatus('老师', 'learning');
  const before = wordTimesValue.get();
  const at = Math.max(...Object.values(before));
  const earned = (time: number) =>
    new Map(['朋友', '老师'].map((w) => [w, { learning: time, known: time }]));
  raiseWordStatuses(earned(Math.min(...Object.values(before))));
  expect(saved()).toEqual({ 老师: 'learning' });
  raiseWordStatuses(earned(at + 1));
  expect(saved()).toEqual({ 朋友: 'known', 老师: 'known' });
  expect(wordTimesValue.get()).toEqual(before);
});

it('keeps a known word known when a device with less practice syncs', async () => {
  const { mergeWordMarks, raiseWordStatuses, wordMarksValue } = await load();
  raiseWordStatuses(new Map([['朋友', { learning: 9 }]]));
  const other = wordMarksValue.get();
  raiseWordStatuses(new Map([['朋友', { known: 5 }]]));
  const here = wordMarksValue.get();
  expect(mergeWordMarks(here, other)).toEqual(here);
  expect(mergeWordMarks(other, here)).toEqual(here);
});
