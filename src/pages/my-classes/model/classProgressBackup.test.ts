// @vitest-environment jsdom
import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  _resetProgressCache,
  getProgress,
  pendingMistakes,
  updateProgress,
} from '@/entities/practice/index.ts';
import ClassProgressBackup from '@/pages/my-classes/ui/ClassProgressBackup.tsx';
import {
  exportClassProgress,
  importClassProgress,
} from '@/pages/my-classes/model/classProgressBackup.ts';

beforeEach(() => {
  localStorage.clear();
  _resetProgressCache();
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
  const backup = exportClassProgress();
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
  importClassProgress(backup);
  const saved = JSON.parse(localStorage.getItem('hanzi:progress')!) as {
    classPractice: unknown;
    lessons: unknown;
  };
  expect(saved.classPractice).toEqual({ '1:write:1': 5, '2:zh-en:1': 4 });
  expect(saved.lessons).toEqual({
    '1:3': { meaning: { best: 2, at: 1 } },
  });
  expect(
    pendingMistakes(getProgress().mistakes).map(([, mistake]) => mistake.item),
  ).toEqual(['妈妈', '你好']);
});

it('tells the learner when a backup was exported or imported', async () => {
  render(createElement(ClassProgressBackup));
  fireEvent.click(screen.getByRole('button', { name: 'Export progress' }));
  expect(screen.getByRole('status').textContent).toBe('Progress exported.');

  const input = document.querySelector('input[type="file"]')!;
  fireEvent.change(input, {
    target: {
      files: [new File([exportClassProgress()], 'backup.json')],
    },
  });
  expect(
    await screen.findByText(
      'Progress imported. Best scores and mistakes were combined.',
    ),
  ).toBeTruthy();

  fireEvent.change(input, {
    target: { files: [new File(['nope'], 'bad.json')] },
  });
  expect(
    await screen.findByText(
      'Could not import progress. Check that this is a valid My Classes backup.',
    ),
  ).toBeTruthy();
});

it('rejects invalid files without changing stored progress', () => {
  localStorage.setItem('hanzi:progress', 'original');
  expect(() =>
    importClassProgress(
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
  const backup = exportClassProgress();
  localStorage.setItem(
    'hanzi:progress',
    JSON.stringify({ version: 2, chars: {}, lessons: {} }),
  );
  _resetProgressCache();
  const before = localStorage.getItem('hanzi:progress');
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('QuotaExceededError');
  });
  expect(() => importClassProgress(backup)).toThrow();
  expect(localStorage.getItem('hanzi:progress')).toBe(before);
});

it('imports legacy backups once and keeps completed repetitions closed across imports', () => {
  const old = JSON.stringify({
    format: 'hanzi-my-classes',
    version: 1,
    classPractice: {},
    classMistakes: { '1': ['你好'] },
  });
  importClassProgress(old);
  const [id, entry] = pendingMistakes(getProgress().mistakes)[0]!;
  const pending = exportClassProgress();
  updateProgress((progress) => ({
    ...progress,
    mistakes: { ...progress.mistakes, [id]: { ...entry, reviewedAt: 123 } },
  }));
  const completed = exportClassProgress();
  importClassProgress(pending);
  importClassProgress(old);
  expect(pendingMistakes(getProgress().mistakes)).toEqual([]);

  localStorage.clear();
  _resetProgressCache();
  importClassProgress(completed);
  importClassProgress(pending);
  expect(getProgress().mistakes?.[id]?.reviewedAt).toBe(123);
  expect(pendingMistakes(getProgress().mistakes)).toEqual([]);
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
  const backup = exportClassProgress();
  expect(JSON.parse(backup)).toMatchObject({
    classPracticeStats: { '1:zh-en:1': { tries: [at(10, 2), at(30, 4)] } },
  });

  updateProgress(() => ({
    version: 2,
    chars: {},
    lessons: {},
    classPractice: { '1:zh-en:1': 3 },
    classPracticeStats: { '1:zh-en:1': { tries: [at(10, 2), at(20, 3)] } },
  }));
  importClassProgress(backup);
  expect(getProgress().classPracticeStats?.['1:zh-en:1']).toEqual({
    tries: [at(10, 2), at(20, 3), at(30, 4)],
  });
});
