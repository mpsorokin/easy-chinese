// @vitest-environment jsdom
import { beforeEach, expect, it } from 'vitest';
import {
  addClassMistakes,
  classMistakes,
  removeClassMistakes,
  resetClassMistakes,
} from '@/entities/class-lesson/model/classMistakes.ts';

beforeEach(() => {
  localStorage.clear();
  resetClassMistakes();
});

it('keeps the wrong words of each lesson once, until they are answered right', () => {
  addClassMistakes(1, ['你', '好']);
  addClassMistakes(1, ['好', '我']);
  addClassMistakes(2, ['爸爸']);
  expect(classMistakes(1)).toEqual(['你', '好', '我']);
  expect(classMistakes(2)).toEqual(['爸爸']);

  removeClassMistakes(1, ['好']);
  expect(classMistakes(1)).toEqual(['你', '我']);
  removeClassMistakes(2, ['爸爸']);
  expect(classMistakes(2)).toEqual([]);
  expect(JSON.parse(localStorage.getItem('hanzi:classMistakes')!)).toEqual({
    1: ['你', '我'],
  });
});

it('ignores stored data of the wrong shape', () => {
  localStorage.setItem(
    'hanzi:classMistakes',
    JSON.stringify({ 1: ['你', 3], 2: 'x', 3: ['水', '水'] }),
  );
  resetClassMistakes();
  expect(classMistakes(1)).toEqual([]);
  expect(classMistakes(2)).toEqual([]);
  expect(classMistakes(3)).toEqual(['水']);
});
