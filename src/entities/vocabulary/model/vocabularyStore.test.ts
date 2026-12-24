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

const DATES = 'hanzi:vocabularyDates';
const savedDates = (): unknown =>
  JSON.parse(localStorage.getItem(DATES) ?? 'null');

it('dates every known word: from its practice, or from today without any', async () => {
  const { raiseWordStatuses } = await load();
  localStorage.setItem(KEY, JSON.stringify({ 老师: 'known', 学生: 'known' }));
  raiseWordStatuses(
    new Map([
      ['朋友', { learning: 9, known: 9, knownSince: 5 }],
      ['老师', { known: 0 }], // before times were kept
      ['中文', { learning: 9 }],
    ]),
    1000,
  );
  const dates = {
    朋友: { known: 5 },
    老师: { known: 1000 },
    学生: { known: 1000 },
  };
  expect(savedDates()).toEqual(dates);
  // A date never changes with later practice.
  raiseWordStatuses(new Map([['朋友', { known: 50, knownSince: 2 }]]), 2000);
  expect(savedDates()).toEqual(dates);
});

it('dates a word set by hand from the change, or from the practice after it', async () => {
  const { raiseWordStatuses } = await load();
  localStorage.setItem(
    KEY,
    JSON.stringify({ 老师: 'known', 学生: 'learning' }),
  );
  localStorage.setItem(
    'hanzi:vocabularyTimes',
    JSON.stringify({ 老师: 100, 学生: 100 }),
  );
  raiseWordStatuses(
    new Map([
      ['老师', { known: 50, knownSince: 20 }],
      ['学生', { known: 300, knownSince: 20 }],
    ]),
    1000,
  );
  expect(savedDates()).toEqual({ 老师: { known: 100 }, 学生: { known: 300 } });
});

it('moves a word through the checks, each from the status before it', async () => {
  const { passWordChecks, raiseWordStatuses, setWordStatus, wordTimesValue } =
    await load();
  const word = '朋友';
  raiseWordStatuses(new Map([[word, { known: 5, knownSince: 5 }]]));
  const pass = (stage: 'check1' | 'check2' | 'mastered', at: number) =>
    passWordChecks([{ word, stage, startedAt: at - 1, at }]);
  pass('check2', 10); // not its turn
  expect(saved()).toEqual({ [word]: 'known' });
  pass('check1', 20);
  pass('check1', 25); // once only
  raiseWordStatuses(new Map([[word, { known: 30 }]])); // practice never moves it back
  pass('check2', 40);
  pass('mastered', 60);
  expect(saved()).toEqual({ [word]: 'mastered' });
  expect(savedDates()).toEqual({
    [word]: { known: 5, check1: 20, check2: 40, mastered: 60 },
  });

  // Set back by hand, it starts again; a check from before that does not count.
  setWordStatus(word, 'known');
  const at = wordTimesValue.get()[word]!;
  expect(savedDates()).toEqual({ [word]: { known: at } });
  pass('check1', at);
  expect(saved()).toEqual({ [word]: 'known' });
  pass('check1', at + 2);
  expect(saved()).toEqual({ [word]: 'check1' });
  setWordStatus(word, 'learning');
  expect(savedDates()).toEqual({});
});

it('gives a passed word the date that storage refused', async () => {
  const word = '朋友';
  const check = { word, stage: 'check1', startedAt: 19, at: 20 } as const;
  const first = await load();
  first.raiseWordStatuses(new Map([[word, { known: 5, knownSince: 5 }]]));
  const setItem = localStorage.setItem.bind(localStorage);
  const blocked = vi
    .spyOn(Storage.prototype, 'setItem')
    .mockImplementation((key, value) => {
      if (key === 'hanzi:vocabularyDates') throw new Error('QuotaExceeded');
      setItem(key, value);
    });
  first.passWordChecks([check]);
  blocked.mockRestore();
  expect(saved()).toEqual({ [word]: 'check1' });
  expect(savedDates()).toEqual({ [word]: { known: 5 } });

  // The next start reads the check from the progress again.
  vi.resetModules();
  const { passWordChecks, setWordStatus } = await load();
  passWordChecks([check]);
  expect(savedDates()).toEqual({ [word]: { known: 5, check1: 20 } });
  passWordChecks([{ ...check, at: 30 }]); // a date it has stays
  expect(savedDates()).toEqual({ [word]: { known: 5, check1: 20 } });

  setWordStatus(word, 'learning');
  passWordChecks([check]);
  expect(savedDates()).toEqual({});
});

it('merges the dates of two devices, the earlier of each', async () => {
  const { mergeWordMarks, normalizeWordMarks } = await load();
  const here = {
    你: { status: 'check1' as const, at: 0, dates: { known: 9, check1: 20 } },
    好: { status: 'known' as const, at: 7, dates: { known: 7 } },
  };
  const other = {
    你: { status: 'known' as const, at: 0, dates: { known: 5 } },
    好: { status: 'mastered' as const, at: 3, dates: { known: 1 } },
  };
  const merged = {
    你: { status: 'check1', at: 0, dates: { known: 5, check1: 20 } },
    好: here.好, // changed by hand later
  };
  expect(mergeWordMarks(here, other)).toEqual(merged);
  expect(mergeWordMarks(other, here)).toEqual(merged);
  expect(normalizeWordMarks(JSON.parse(JSON.stringify(here)))).toEqual(here);
});
