// Transfers class scores and the review queue. Older backups hold one word per lesson.
import { isRecord } from '@/shared/lib/index.ts';
import {
  CLASS_PRACTICE_KEY,
  getProgress,
  isMistakeEntry,
  legacyClassMistakes,
  mergeMistakes,
  mergePracticeStats,
  normalizeClassPracticeStats,
  normalizeMistakes,
  updateProgress,
} from '@/entities/practice/index.ts';

const isScore = (score: unknown): score is number =>
  typeof score === 'number' &&
  Number.isInteger(score) &&
  score >= 0 &&
  score <= 5;

const isWords = (words: unknown): words is string[] =>
  Array.isArray(words) && words.every((word) => typeof word === 'string');

function parseBackup(text: string) {
  const raw: unknown = JSON.parse(text);
  if (
    !isRecord(raw) ||
    raw.format !== 'hanzi-my-classes' ||
    !isRecord(raw.classPractice)
  )
    throw new Error('Invalid backup');

  const scores = Object.entries(raw.classPractice);
  const classPractice = scores.filter(
    (entry): entry is [string, number] =>
      CLASS_PRACTICE_KEY.test(entry[0]) && isScore(entry[1]),
  );
  if (classPractice.length !== scores.length) throw new Error('Invalid backup');
  // Optional: backups made before attempts were counted have none.
  const stats = normalizeClassPracticeStats(raw.classPracticeStats) ?? {};

  if (
    raw.version === 1 &&
    isRecord(raw.classMistakes) &&
    Object.entries(raw.classMistakes).every(
      ([key, words]) => /^\d+$/.test(key) && isWords(words),
    )
  )
    return {
      classPractice,
      stats,
      mistakes: legacyClassMistakes(raw.classMistakes),
    };

  if (
    raw.version === 2 &&
    isRecord(raw.mistakes) &&
    Object.entries(raw.mistakes).every(([id, entry]) =>
      isMistakeEntry(id, entry),
    )
  )
    return {
      classPractice,
      stats,
      mistakes: normalizeMistakes(raw.mistakes),
    };

  throw new Error('Invalid backup');
}

export function exportClassProgress(): string {
  const progress = getProgress();
  return JSON.stringify(
    {
      format: 'hanzi-my-classes',
      version: 2,
      exportedAt: new Date().toISOString(),
      classPractice: progress.classPractice ?? {},
      classPracticeStats: progress.classPracticeStats ?? {},
      mistakes: progress.mistakes ?? {},
    },
    null,
    2,
  );
}

export function importClassProgress(text: string): void {
  const backup = parseBackup(text);
  const before = getProgress();
  const classPractice = { ...before.classPractice };
  for (const [key, score] of backup.classPractice)
    classPractice[key] = Math.max(classPractice[key] ?? 0, score);
  const classPracticeStats = mergePracticeStats(
    before.classPracticeStats,
    backup.stats,
  );
  const mistakes = mergeMistakes(before.mistakes, backup.mistakes);
  if (
    !updateProgress(() => ({
      ...before,
      classPractice,
      ...(Object.keys(classPracticeStats).length ? { classPracticeStats } : {}),
      mistakes,
    }))
  ) {
    updateProgress(() => before);
    throw new Error('Could not save the imported progress');
  }
}
