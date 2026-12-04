// A file with the My Classes progress (best scores and mistake lists), so it can move to
// another device or browser. Importing merges it with what is stored here.
import { isRecord } from '@/shared/lib/index.ts';
import { getProgress, updateProgress } from '@/entities/practice/index.ts';
import {
  allClassMistakes,
  replaceClassMistakes,
} from '@/entities/class-lesson/index.ts';

type Backup = {
  format: 'hanzi-my-classes';
  version: 1;
  exportedAt: string;
  classPractice: Record<string, number>;
  classMistakes: Record<string, string[]>;
};

const isScore = (score: unknown): score is number =>
  typeof score === 'number' &&
  Number.isInteger(score) &&
  score >= 0 &&
  score <= 5;

const isWords = (words: unknown): words is string[] =>
  Array.isArray(words) && words.every((word) => typeof word === 'string');

function parseBackup(text: string): Backup {
  const raw: unknown = JSON.parse(text);
  if (
    !isRecord(raw) ||
    raw.format !== 'hanzi-my-classes' ||
    raw.version !== 1 ||
    !isRecord(raw.classPractice) ||
    !isRecord(raw.classMistakes) ||
    !Object.entries(raw.classPractice).every(
      ([key, score]) => /^\d+:[a-z-]+:\d+$/.test(key) && isScore(score),
    ) ||
    !Object.entries(raw.classMistakes).every(
      ([key, words]) => /^\d+$/.test(key) && isWords(words),
    )
  )
    throw new Error('Invalid backup');
  return raw as Backup;
}

export function exportClassProgress(): string {
  const backup: Backup = {
    format: 'hanzi-my-classes',
    version: 1,
    exportedAt: new Date().toISOString(),
    classPractice: getProgress().classPractice ?? {},
    classMistakes: Object.fromEntries(
      Object.entries(allClassMistakes()).flatMap(([lesson, words]) =>
        words ? [[lesson, words]] : [],
      ),
    ),
  };
  return JSON.stringify(backup, null, 2);
}

// Keeps the better score of each round and the union of each mistakes list. Throws on an
// invalid file, or when storage refuses the result; nothing is changed then.
export function importClassProgress(text: string): void {
  const backup = parseBackup(text);

  const progressBefore = getProgress();
  const scores = { ...progressBefore.classPractice };
  for (const [key, score] of Object.entries(backup.classPractice))
    scores[key] = Math.max(scores[key] ?? 0, score);
  const mistakes = { ...allClassMistakes() };
  for (const [lesson, words] of Object.entries(backup.classMistakes))
    mistakes[lesson] = [...new Set([...(mistakes[lesson] ?? []), ...words])];

  const progressSaved = updateProgress((p) => ({
    ...p,
    classPractice: scores,
  }));
  if (!progressSaved || !replaceClassMistakes(mistakes)) {
    updateProgress(() => progressBefore);
    throw new Error('Could not save the imported progress');
  }
}
