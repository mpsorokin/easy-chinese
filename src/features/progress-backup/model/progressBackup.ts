// All learning progress as one file: results, review boxes, streak and mistakes, unfinished
// rounds, word statuses, handwriting and the grammar texts. Settings stay with the device.
// Importing merges the file into what is here. Backups made by My Classes before (class
// results only) still work.
import {
  CLASS_PRACTICE_KEY,
  emptyProgress,
  isMistakeEntry,
  isStars,
  legacyClassMistakes,
  loadSessions,
  mergeProgress,
  mergeSessions,
  normalizeClassPracticeStats,
  normalizeMistakes,
  normalizeProgress,
  normalizeSessions,
  progressValue,
  sessionsValue,
  type Mistakes,
  type Progress,
  type Sessions,
} from '@/entities/practice/index.ts';
import {
  mergeWritings,
  normalizeWritings,
  writingsValue,
  type Writings,
} from '@/entities/grammar/index.ts';
import {
  mergeStoryPath,
  normalizeStoryPath,
  storyPathValue,
  type StoryPathProgress,
} from '@/entities/story-path/index.ts';
import {
  mergeWordMarks,
  normalizeWordDates,
  normalizeWordStatuses,
  normalizeWordTimes,
  toWordMarks,
  wordDatesValue,
  wordMarksValue,
  wordStatusesValue,
  wordTimesValue,
  type WordMarks,
} from '@/entities/vocabulary/index.ts';
import {
  mergeWordWriting,
  normalizeWordWriting,
  wordWritingValue,
  type WordWritingJournals,
} from '@/entities/word-writing/index.ts';
import { isRecord, type StoredValue } from '@/shared/lib/index.ts';

const FORMAT = 'easy-chinese-progress';
const CLASS_FORMAT = 'hanzi-my-classes';

type Backup = {
  progress: Progress;
  // Missing in the class backups.
  sessions?: Sessions;
  vocabulary?: WordMarks;
  wordWriting?: WordWritingJournals;
  // Files made before the grammar course have none.
  grammarWritings?: Writings;
  // Files made before Story Path have none.
  storyPath?: StoryPathProgress;
};

const invalid = () => new Error('Invalid backup');

const isWords = (words: unknown): words is string[] =>
  Array.isArray(words) && words.every((word) => typeof word === 'string');

// The mistakes of a class backup; version 1 holds one list of words per lesson.
function classMistakes(raw: Record<string, unknown>): Mistakes {
  if (
    raw.version === 1 &&
    isRecord(raw.classMistakes) &&
    Object.entries(raw.classMistakes).every(
      ([key, words]) => /^\d+$/.test(key) && isWords(words),
    )
  )
    return legacyClassMistakes(raw.classMistakes);
  if (
    raw.version === 2 &&
    isRecord(raw.mistakes) &&
    Object.entries(raw.mistakes).every(([id, entry]) =>
      isMistakeEntry(id, entry),
    )
  )
    return normalizeMistakes(raw.mistakes);
  throw invalid();
}

function parseClassBackup(raw: Record<string, unknown>): Backup {
  if (!isRecord(raw.classPractice)) throw invalid();
  const scores = Object.entries(raw.classPractice);
  const classPractice = scores.filter(
    (entry): entry is [string, number] =>
      CLASS_PRACTICE_KEY.test(entry[0]) && isStars(entry[1]),
  );
  if (classPractice.length !== scores.length) throw invalid();
  return {
    progress: {
      ...emptyProgress(),
      classPractice: Object.fromEntries(classPractice),
      // Optional: backups made before attempts were counted have none.
      classPracticeStats:
        normalizeClassPracticeStats(raw.classPracticeStats) ?? {},
      mistakes: classMistakes(raw),
    },
  };
}

function parseBackup(text: string): Backup {
  const raw: unknown = JSON.parse(text);
  if (!isRecord(raw)) throw invalid();
  if (raw.format === CLASS_FORMAT) return parseClassBackup(raw);
  const progress = normalizeProgress(raw.progress);
  if (
    raw.format !== FORMAT ||
    raw.version !== 1 ||
    !progress ||
    !isRecord(raw.sessions) ||
    !isRecord(raw.vocabulary) ||
    !isRecord(raw.wordWriting)
  )
    throw invalid();
  // Each part goes through the same checks as the app's own storage.
  return {
    progress,
    sessions: normalizeSessions(raw.sessions),
    // Files made before the times or the dates were kept have none.
    vocabulary: toWordMarks(
      normalizeWordStatuses(raw.vocabulary),
      normalizeWordTimes(raw.vocabularyTimes),
      normalizeWordDates(raw.vocabularyDates),
    ),
    wordWriting: normalizeWordWriting(raw.wordWriting),
    grammarWritings: normalizeWritings(raw.grammarWritings),
    storyPath: normalizeStoryPath(raw.storyPath),
  };
}

export function exportProgress(): string {
  return JSON.stringify(
    {
      format: FORMAT,
      version: 1,
      exportedAt: new Date().toISOString(),
      progress: progressValue.get(),
      sessions: loadSessions(),
      vocabulary: wordStatusesValue.get(),
      vocabularyTimes: wordTimesValue.get(),
      vocabularyDates: wordDatesValue.get(),
      wordWriting: wordWritingValue.get(),
      grammarWritings: writingsValue.get(),
      storyPath: storyPathValue.get(),
    },
    null,
    2,
  );
}

type Change = { save: () => boolean; undo: () => void };

function change<T>(
  stored: Pick<StoredValue<T>, 'get' | 'set'>,
  incoming: T | undefined,
  merge: (current: T, incoming: T) => T,
): Change[] {
  if (incoming === undefined) return [];
  const before = stored.get();
  const after = merge(before, incoming);
  return [{ save: () => stored.set(after), undo: () => stored.set(before) }];
}

// Merges a backup into the saved progress, all of it or, when the file is not valid or
// storage refuses a part, nothing.
export function importProgress(text: string): void {
  const backup = parseBackup(text);
  const changes = [
    ...change(progressValue, backup.progress, mergeProgress),
    ...change(sessionsValue, backup.sessions, mergeSessions),
    ...change(wordMarksValue, backup.vocabulary, mergeWordMarks),
    ...change(wordWritingValue, backup.wordWriting, mergeWordWriting),
    ...change(writingsValue, backup.grammarWritings, mergeWritings),
    ...change(storyPathValue, backup.storyPath, mergeStoryPath),
  ];
  const failed = changes.findIndex(({ save }) => !save());
  if (failed < 0) return;
  for (const { undo } of changes.slice(0, failed + 1)) undo();
  throw new Error('Could not save the imported progress');
}
