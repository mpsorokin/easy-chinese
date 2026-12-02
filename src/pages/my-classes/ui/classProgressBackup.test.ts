// @vitest-environment jsdom
import { beforeEach, expect, it } from 'vitest';
import { _resetProgressCache } from '@/entities/progress/index.ts';
import {
  exportClassProgress,
  importClassProgress,
} from './classProgressBackup.ts';

beforeEach(() => {
  localStorage.clear();
  _resetProgressCache();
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
