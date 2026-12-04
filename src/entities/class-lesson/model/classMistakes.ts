// Words of a class lesson answered wrong in its practice rounds, stored under
// `hanzi:classMistakes` as { lessonId: [word, …] } and shared by every reader of the tab.
// A word leaves the list once it is answered right in the mistakes round.
import { useSyncExternalStore } from 'react';
import { createStore } from '@/shared/lib/index.ts';

export type ClassMistakes = Partial<Record<string, string[]>>;

function normalize(raw: unknown): ClassMistakes {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw).flatMap(([lesson, words]) =>
      Array.isArray(words) &&
      words.length > 0 &&
      words.every((w) => typeof w === 'string')
        ? [[lesson, [...new Set<string>(words)]]]
        : [],
    ),
  );
}

const mistakes = createStore<{ classMistakes: ClassMistakes }>('hanzi:').key(
  'classMistakes',
  normalize,
);

export const useClassMistakes = () =>
  useSyncExternalStore(mistakes.subscribe, mistakes.get);

// Every lesson's list, and a whole new set of lists (false when storage refused it).
export const allClassMistakes = mistakes.get;
export const replaceClassMistakes = mistakes.set;

export const classMistakes = (lesson: number): string[] =>
  mistakes.get()[lesson] ?? [];

function change(lesson: number, words: (list: string[]) => string[]) {
  const all = mistakes.get();
  const before = all[lesson] ?? [];
  const after = words(before);
  if (after.length === before.length && after.every((w, i) => w === before[i]))
    return;
  const next = { ...all };
  if (after.length) next[lesson] = after;
  else delete next[lesson];
  mistakes.set(next);
}

export const addClassMistakes = (lesson: number, words: readonly string[]) =>
  change(lesson, (list) => [...new Set([...list, ...words])]);

export const removeClassMistakes = (lesson: number, words: readonly string[]) =>
  change(lesson, (list) => list.filter((w) => !words.includes(w)));

// Tests only: forget the in-memory copy.
export const resetClassMistakes = mistakes.reset;
