// @vitest-environment jsdom
import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { t } from '@/shared/i18n/en.ts';
import { stubDialog } from '@/shared/lib/test/dom.ts';
import {
  _resetProgressCache,
  getProgress,
  pendingItems,
  updateProgress,
} from '@/entities/practice/index.ts';
import { recordOutcome, storyPathValue } from '@/entities/story-path/index.ts';
import ProgressBackup from '@/features/progress-backup/ui/ProgressBackup.tsx';
import {
  exportProgress,
  importProgress,
} from '@/features/progress-backup/model/progressBackup.ts';

beforeEach(() => {
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:progress');
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('round trips class progress and merges without touching other progress', () => {
  localStorage.setItem(
    'hanzi:progress',
    JSON.stringify({
      version: 2,
      chars: {},
      lessons: {},
      classPractice: { '1:write:1': 5 },
    }),
  );
  localStorage.setItem(
    'hanzi:classMistakes',
    JSON.stringify({ '1': ['你好'] }),
  );
  const backup = exportProgress();
  localStorage.setItem(
    'hanzi:progress',
    JSON.stringify({
      version: 2,
      chars: {},
      lessons: { '1:3': { meaning: { best: 2, at: 1 } } },
      classPractice: { '1:write:1': 2, '2:zh-en:1': 4 },
    }),
  );
  localStorage.setItem(
    'hanzi:classMistakes',
    JSON.stringify({ '1': ['妈妈'] }),
  );
  _resetProgressCache();
  importProgress(backup);
  const saved = JSON.parse(localStorage.getItem('hanzi:progress')!) as {
    classPractice: unknown;
    lessons: unknown;
  };
  expect(saved.classPractice).toEqual({ '1:write:1': 5, '2:zh-en:1': 4 });
  expect(saved.lessons).toEqual({
    '1:3': { meaning: { best: 2, at: 1 } },
  });
  expect(pendingItems(getProgress().mistakes)).toEqual(['妈妈', '你好']);
});

it('tells the learner when a backup was exported or imported', async () => {
  stubDialog();
  render(createElement(ProgressBackup));
  fireEvent.click(screen.getByRole('button', { name: t.backup.title }));
  expect(screen.getByRole('dialog', { name: t.backup.title })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: t.backup.export }));
  expect(screen.getByRole('status').textContent).toBe(t.backup.exported);

  const input = document.querySelector('input[type="file"]')!;
  fireEvent.change(input, {
    target: {
      files: [new File([exportProgress()], 'backup.json')],
    },
  });
  expect(await screen.findByText(t.backup.imported)).toBeTruthy();

  fireEvent.change(input, {
    target: { files: [new File(['nope'], 'bad.json')] },
  });
  expect(await screen.findByText(t.backup.importFailed)).toBeTruthy();
});

it('rejects invalid files without changing stored progress', () => {
  localStorage.setItem('hanzi:progress', 'original');
  expect(() =>
    importProgress(
      JSON.stringify({
        format: 'hanzi-my-classes',
        version: 1,
        classPractice: { '1:write:1': 8 },
        classMistakes: {},
      }),
    ),
  ).toThrow();
  expect(localStorage.getItem('hanzi:progress')).toBe('original');
});

it('changes nothing when storage refuses the import', () => {
  const backup = exportProgress();
  localStorage.setItem(
    'hanzi:progress',
    JSON.stringify({ version: 2, chars: {}, lessons: {} }),
  );
  _resetProgressCache();
  const before = localStorage.getItem('hanzi:progress');
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('QuotaExceededError');
  });
  expect(() => importProgress(backup)).toThrow();
  expect(localStorage.getItem('hanzi:progress')).toBe(before);
});

it('imports legacy backups once and keeps completed repetitions closed across imports', () => {
  const old = JSON.stringify({
    format: 'hanzi-my-classes',
    version: 1,
    classPractice: {},
    classMistakes: { '1': ['你好'] },
  });
  importProgress(old);
  const id = 'class:1:你好';
  expect(getProgress().mistakes).toEqual({ [id]: { at: 0 } });
  const pending = exportProgress();
  updateProgress((progress) => ({
    ...progress,
    mistakes: { ...progress.mistakes, [id]: { at: 0, doneAt: 123 } },
  }));
  const completed = exportProgress();
  importProgress(pending);
  importProgress(old);
  expect(pendingItems(getProgress().mistakes)).toEqual([]);

  localStorage.clear();
  _resetProgressCache();
  importProgress(completed);
  importProgress(pending);
  expect(getProgress().mistakes?.[id]?.doneAt).toBe(123);
  expect(pendingItems(getProgress().mistakes)).toEqual([]);
});

it('carries the tries of every exercise and merges both devices', () => {
  const at = (time: number, stars: number) => ({
    stars,
    right: stars * 2,
    total: 10,
    at: time,
  });
  updateProgress(() => ({
    version: 2,
    chars: {},
    lessons: {},
    classPractice: { '1:zh-en:1': 4 },
    classPracticeStats: { '1:zh-en:1': { tries: [at(10, 2), at(30, 4)] } },
  }));
  const backup = exportProgress();
  expect(JSON.parse(backup)).toMatchObject({
    progress: {
      classPracticeStats: { '1:zh-en:1': { tries: [at(10, 2), at(30, 4)] } },
    },
  });

  updateProgress(() => ({
    version: 2,
    chars: {},
    lessons: {},
    classPractice: { '1:zh-en:1': 3 },
    classPracticeStats: { '1:zh-en:1': { tries: [at(10, 2), at(20, 3)] } },
  }));
  importProgress(backup);
  expect(getProgress().classPracticeStats?.['1:zh-en:1']).toEqual({
    tries: [at(10, 2), at(20, 3), at(30, 4)],
  });
});

// Everything a learner has, as stored: every optional part of progress is filled.
const full = () => {
  const now = Date.now();
  return {
    progress: {
      version: 2,
      chars: { 人: { best: 3, attempts: 4, mistakes: 2, lastAt: 50 } },
      lessons: { '1:3': { meaning: { best: 2, at: 1, stars: 4 } } },
      lastClassPractice: '1:zh-en:1',
      classPractice: { '1:zh-en:1': 4 },
      storyPractice: { 'my-day:zh-en:1': 5 },
      journey: { '1:c3:story': { best: 3, at: 5 } },
      srs: { 你好: { box: 2, due: now } },
      daily: { day: '2026-12-20', streak: 9 },
      history: { '2026-12-20': { chars: 1, answers: 9 } },
    },
    sessions: {
      quiz: {},
      story: { '1:c1:story': { step: 2, total: 5, at: now } },
    },
    vocabulary: { 你好: 'known', 妈妈: 'learning' },
    wordWriting: {
      你好: {
        word: '你好',
        attempts: [
          {
            id: 1,
            mode: 'standard',
            startedAt: 7,
            rounds: [],
            passes: [{ mistakes: [0, 1], assisted: false, completedAt: 8 }],
            current: { mistakes: [], assisted: false },
          },
        ],
      },
    },
    grammarWritings: {
      'unit-1:w-abcd1234': {
        id: 'unit-1:w-abcd1234',
        unit: 'unit-1',
        text: '我每天早上喝咖啡。',
        at: 9,
        assessments: [],
      },
    },
  };
};
const stored = () =>
  Object.fromEntries(
    Object.keys(full()).map((key) => [
      key,
      JSON.parse(localStorage.getItem(`hanzi:${key}`) ?? 'null') as unknown,
    ]),
  );
const store = (data: object) => {
  for (const [key, value] of Object.entries(data))
    localStorage.setItem(`hanzi:${key}`, JSON.stringify(value));
};

it('restores everything on an empty device, and a second import changes nothing', () => {
  const data = full();
  store(data);
  const backup = exportProgress();
  localStorage.clear();
  importProgress(backup);
  expect(stored()).toEqual(data);
  importProgress(backup);
  expect(stored()).toEqual(data);
});

it('puts every part back when storage refuses a later one', () => {
  store(full());
  const backup = exportProgress();
  store({
    progress: { version: 2, chars: {}, lessons: {} },
    sessions: { quiz: {}, story: {} },
    vocabulary: { 爸爸: 'known' },
    wordWriting: {},
    grammarWritings: {},
  });
  const before = stored();
  const setItem = localStorage.setItem.bind(localStorage);
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation((key, text) => {
    if (key === 'hanzi:wordWriting' && text !== '{}')
      throw new Error('QuotaExceededError');
    setItem(key, text);
  });
  expect(() => importProgress(backup)).toThrow();
  expect(stored()).toEqual(before);
});

it('rejects a file with a part missing or from a newer version', () => {
  const backup = JSON.parse(exportProgress()) as Record<string, unknown>;
  for (const change of [
    { version: 2 },
    { format: 'other' },
    { progress: null },
    { sessions: undefined },
    { vocabulary: [] },
    { wordWriting: 'x' },
  ])
    expect(() =>
      importProgress(JSON.stringify({ ...backup, ...change })),
    ).toThrow('Invalid backup');
  expect(() => importProgress('[]')).toThrow('Invalid backup');
});

it('carries Story Path, once however often it is imported, and accepts older files', () => {
  const path = recordOutcome({}, 'lesson-11', 'plot/a', 'wrong', 5);
  storyPathValue.set(path);
  const file = exportProgress();
  storyPathValue.set({});
  importProgress(file);
  importProgress(file);
  expect(storyPathValue.get()).toEqual(path);

  const old = JSON.parse(file) as Record<string, unknown>;
  delete old.storyPath;
  importProgress(JSON.stringify(old));
  expect(storyPathValue.get()).toEqual(path);
});
