import { getProgress } from '@/entities/progress/index.ts';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

type Backup = {
  format: 'hanzi-my-classes';
  version: 1;
  exportedAt: string;
  classPractice: Record<string, number>;
  classMistakes: Record<string, string[]>;
};

function readMistakes(): Record<string, string[]> {
  const raw: unknown = JSON.parse(
    localStorage.getItem('hanzi:classMistakes') ?? '{}',
  );
  if (
    !isRecord(raw) ||
    !Object.values(raw).every(
      (words) =>
        Array.isArray(words) && words.every((word) => typeof word === 'string'),
    )
  )
    throw new Error('Invalid mistakes data');
  return raw as Record<string, string[]>;
}

export function exportClassProgress(): string {
  const backup: Backup = {
    format: 'hanzi-my-classes',
    version: 1,
    exportedAt: new Date().toISOString(),
    classPractice: getProgress().classPractice ?? {},
    classMistakes: readMistakes(),
  };
  return JSON.stringify(backup, null, 2);
}

export function importClassProgress(text: string): void {
  const raw: unknown = JSON.parse(text);
  if (
    !isRecord(raw) ||
    raw.format !== 'hanzi-my-classes' ||
    raw.version !== 1 ||
    !isRecord(raw.classPractice) ||
    !isRecord(raw.classMistakes) ||
    !Object.entries(raw.classPractice).every(
      ([key, score]) =>
        /^\d+:[a-z-]+:\d+$/.test(key) &&
        typeof score === 'number' &&
        Number.isInteger(score) &&
        score >= 0 &&
        score <= 5,
    ) ||
    !Object.entries(raw.classMistakes).every(
      ([key, words]) =>
        /^\d+$/.test(key) &&
        Array.isArray(words) &&
        words.every((word) => typeof word === 'string'),
    )
  )
    throw new Error('Invalid backup');

  const progress = getProgress();
  const scores = { ...progress.classPractice };
  for (const [key, score] of Object.entries(raw.classPractice))
    scores[key] = Math.max(scores[key] ?? 0, score as number);
  const mistakes = readMistakes();
  for (const [lesson, words] of Object.entries(raw.classMistakes))
    mistakes[lesson] = [
      ...new Set([...(mistakes[lesson] ?? []), ...(words as string[])]),
    ];

  const previousProgress = localStorage.getItem('hanzi:progress');
  const previousMistakes = localStorage.getItem('hanzi:classMistakes');
  const storedProgress: unknown = previousProgress
    ? JSON.parse(previousProgress)
    : undefined;
  const progressToSave = isRecord(storedProgress) ? storedProgress : progress;
  try {
    localStorage.setItem(
      'hanzi:progress',
      JSON.stringify({ ...progressToSave, classPractice: scores }),
    );
    localStorage.setItem('hanzi:classMistakes', JSON.stringify(mistakes));
  } catch (error) {
    try {
      if (previousProgress === null) localStorage.removeItem('hanzi:progress');
      else localStorage.setItem('hanzi:progress', previousProgress);
      if (previousMistakes === null)
        localStorage.removeItem('hanzi:classMistakes');
      else localStorage.setItem('hanzi:classMistakes', previousMistakes);
    } catch {
      /* Storage is unavailable. */
    }
    throw error;
  }
  for (const key of ['hanzi:progress', 'hanzi:classMistakes'])
    window.dispatchEvent(new StorageEvent('storage', { key }));
}
