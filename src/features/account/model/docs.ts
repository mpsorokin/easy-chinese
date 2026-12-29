// Progress as the documents an account keeps (supabase/migrations): one per lesson, story,
// radical, grammar unit and check, so a finished round sends that one only, and one each for HSK, words and
// activity. Unfinished rounds, handwriting and settings stay on the device. Pure data.
import {
  emptyProgress,
  normalizeProgress,
  type Progress,
} from '@/entities/practice/index.ts';
import {
  mergeWordMarks,
  normalizeWordMarks,
  type WordMarks,
} from '@/entities/vocabulary/index.ts';
import {
  mergeWritings,
  normalizeWritings,
  type Writings,
} from '@/entities/grammar/index.ts';
import {
  mergeStoryPath,
  normalizeStoryPath,
  type StoryPathProgress,
} from '@/entities/story-path/index.ts';
import { isRecord } from '@/shared/lib/index.ts';

export type Doc = Record<string, unknown>;
export type Docs = Record<string, Doc>;

// The names the server accepts; one it refuses would fail the whole call.
const NAME =
  /^(hsk|words|activity|(class|story|radical|grammar|check):[a-z0-9-]{1,48})$/;

// 'class:3:zh-en:1' belongs to 'class:3'.
const owner = (key: string) => key.split(':').slice(0, 2).join(':');

const isFilled = (part: unknown) =>
  isRecord(part) && Object.keys(part).length > 0;

export function toDocs(
  p: Progress,
  words: WordMarks,
  writings: Writings = {},
  storyPath: StoryPathProgress = {},
): Docs {
  const docs = new Map<string, Record<string, Record<string, unknown>>>();
  const put = <T>(
    field: string,
    map: Record<string, T> | undefined,
    docOf: (key: string, value: T) => string,
  ) => {
    for (const [key, value] of Object.entries(map ?? {})) {
      const name = docOf(key, value);
      if (!NAME.test(name)) continue;
      const doc = docs.get(name) ?? {};
      docs.set(name, doc);
      (doc[field] ??= {})[key] = value;
    }
  };
  put('classPractice', p.classPractice, (key) => owner(`class:${key}`));
  put('classPracticeStats', p.classPracticeStats, (key) =>
    owner(`class:${key}`),
  );
  put('storyPractice', p.storyPractice, (key) => owner(`story:${key}`));
  put('storyPracticeStats', p.storyPracticeStats, (key) =>
    owner(`story:${key}`),
  );
  put('grammarPractice', p.grammarPractice, (key) => owner(`grammar:${key}`));
  put('grammarPracticeStats', p.grammarPracticeStats, (key) =>
    owner(`grammar:${key}`),
  );
  put('checkPools', p.checkPools, (key) => `check:${key}`);
  put('checkPractice', p.checkPractice, (key) => owner(`check:${key}`));
  put('checkPracticeStats', p.checkPracticeStats, (key) =>
    owner(`check:${key}`),
  );
  put('writings', writings, (_, { unit }) => `grammar:${unit}`);
  // A chapter of Story Path belongs to its class: 'lesson-11' goes with 'class:11'.
  put('storyPath', storyPath, (key) => key.replace(/^lesson-/, 'class:'));
  put('mistakes', p.mistakes, owner);

  const whole = {
    hsk: {
      chars: p.chars,
      lessons: p.lessons,
      journey: p.journey,
      srs: p.srs,
      exerciseStats: p.exerciseStats,
      copybook: p.copybook,
    },
    activity: {
      daily: p.daily,
      history: p.history,
      removed: p.removed,
      unlogged: p.unlogged,
    },
    words: { words },
  };
  return Object.fromEntries([
    ...docs,
    ...Object.entries(whole)
      .map(([name, doc]): [string, Doc] => [
        name,
        Object.fromEntries(
          Object.entries(doc).filter(([, part]) => isFilled(part)),
        ),
      ])
      .filter(([, doc]) => isFilled(doc)),
  ]);
}

// Received documents as one progress, ready to merge. Checked like the app's own storage:
// the server looks only at the name and the size.
export function fromDocs(docs: readonly unknown[]): {
  progress: Progress;
  words: WordMarks;
  writings: Writings;
  storyPath: StoryPathProgress;
} {
  const raw: Doc = { ...emptyProgress() };
  let words: WordMarks = {};
  let writings: Writings = {};
  let storyPath: StoryPathProgress = {};
  for (const doc of docs) {
    if (!isRecord(doc)) continue;
    for (const [field, part] of Object.entries(doc)) {
      if (!isRecord(part)) continue;
      if (field === 'words')
        words = mergeWordMarks(words, normalizeWordMarks(part));
      else if (field === 'writings')
        writings = mergeWritings(writings, normalizeWritings(part));
      else if (field === 'storyPath')
        storyPath = mergeStoryPath(storyPath, normalizeStoryPath(part));
      else raw[field] = { ...(raw[field] as Doc | undefined), ...part };
    }
  }
  return {
    progress: normalizeProgress(raw) ?? emptyProgress(),
    words,
    writings,
    storyPath,
  };
}

// JSON with sorted keys: PostgreSQL returns them in an order of its own.
function sorted(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sorted);
  if (!isRecord(value)) return value;
  return Object.keys(value)
    .sort()
    .map((key) => [key, sorted(value[key])]);
}

// A short fingerprint, to see whether a document changed since it was last exchanged
// (cyrb53; not for security).
export function hashDoc(doc: unknown): string {
  const text = JSON.stringify(sorted(doc));
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    a = Math.imul(a ^ code, 2654435761);
    b = Math.imul(b ^ code, 1597334677);
  }
  a =
    Math.imul(a ^ (a >>> 16), 2246822507) ^
    Math.imul(b ^ (b >>> 13), 3266489909);
  b =
    Math.imul(b ^ (b >>> 16), 2246822507) ^
    Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
