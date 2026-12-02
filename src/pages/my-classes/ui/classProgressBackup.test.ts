// @vitest-environment jsdom
import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { _resetProgressCache } from '@/entities/progress/index.ts';
import ClassProgressBackup from './ClassProgressBackup.tsx';
import {
  exportClassProgress,
  importClassProgress,
} from './classProgressBackup.ts';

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
      lessons: { existing: {} },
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
    existing: {},
  });
  expect(JSON.parse(localStorage.getItem('hanzi:classMistakes')!)).toEqual({
    '1': ['妈妈', '你好'],
  });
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
