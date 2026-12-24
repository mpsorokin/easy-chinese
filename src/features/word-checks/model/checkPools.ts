// A started check: its rounds, what is left of it and the words that got through. The words
// pass by the same rule that makes a word Known: every exercise is finished, writing aside,
// and the word does not wait in the mistakes. Pure data.
import {
  checkMistakeSource,
  mistakeDoneAt,
  pendingItems,
  practiceKey,
  type CheckPool,
  type PracticeUnit,
  type Progress,
} from '@/entities/practice/index.ts';
import {
  isKnownStatus,
  vocabulary,
  vocabularyEntry,
  type PassedCheck,
  type WordStatuses,
} from '@/entities/vocabulary/index.ts';
import {
  CLASS_WRITING,
  checkPoolPath,
  choiceModes,
  type PracticeMode,
} from '@/shared/config/index.ts';
import type { HskWord } from '@/shared/content/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { formatDate, romanNumeral } from '@/shared/lib/index.ts';

export type StartedCheck = CheckPool & {
  id: string;
  title: string;
  entries: HskWord[]; // its words still in the vocabulary
  done: number; // exercises finished, writing aside
  total: number;
  waiting: string[]; // the words left in its mistakes
  passed: { word: string; at: number }[];
  finished: boolean;
};

const entriesOf = (words: readonly string[]) =>
  words.flatMap((w) => vocabularyEntry(w) ?? []);

function stateOf(
  progress: Progress,
  id: string,
  pool: CheckPool,
): Omit<StartedCheck, 'title'> {
  const scope = checkMistakeSource(id);
  const entries = entriesOf(pool.words);
  const inPool = new Set(entries.map(({ w }) => w));
  // Finished again later, an exercise still counts from its first time.
  const times = choiceModes.flatMap(
    (mode) =>
      progress.checkPracticeStats?.[practiceKey(id, mode, 1)]?.tries[0]?.at ??
      [],
  );
  const waiting = pendingItems(progress.mistakes, scope).filter((w) =>
    inPool.has(w),
  );
  const allDone = times.length === choiceModes.length;
  const passed = allDone
    ? entries
        .filter(({ w }) => !waiting.includes(w))
        .map(({ w }) => ({
          word: w,
          at: Math.max(
            ...times,
            mistakeDoneAt(progress.mistakes, scope, w) ?? 0,
          ),
        }))
    : [];
  return {
    ...pool,
    id,
    entries,
    done: times.length,
    total: choiceModes.length,
    waiting,
    passed,
    finished: allDone && !waiting.length,
  };
}

// Every started check, the latest first. Several of one stage started on the same day are
// told apart by a number.
export function startedChecks(progress: Progress): StartedCheck[] {
  const inOrder = Object.entries(progress.checkPools ?? {}).sort(
    ([a, one], [b, other]) => one.at - other.at || a.localeCompare(b),
  );
  const nameOf = ({ stage, at }: CheckPool) =>
    `${t.wordStatus[stage]} · ${formatDate(at)}`;
  const names = inOrder.map(([, pool]) => nameOf(pool));
  return inOrder
    .map(([id, pool], i) => {
      const name = names[i]!;
      const number = names.slice(0, i + 1).filter((one) => one === name).length;
      const several = names.indexOf(name) !== names.lastIndexOf(name);
      return {
        ...stateOf(progress, id, pool),
        title: several ? `${name} · ${romanNumeral(number)}` : name,
      };
    })
    .reverse();
}

export const startedCheck = (progress: Progress, id: string | undefined) =>
  startedChecks(progress).find(
    (check) => check.id === id && check.entries.length > 0,
  );

// What the vocabulary needs to move the words on.
export const passedChecks = (progress: Progress): PassedCheck[] =>
  Object.entries(progress.checkPools ?? {}).flatMap(([id, pool]) =>
    stateOf(progress, id, pool).passed.map(({ word, at }) => ({
      word,
      stage: pool.stage,
      startedAt: pool.at,
      at,
    })),
  );

export const checkModes: readonly PracticeMode[] = [
  ...choiceModes,
  CLASS_WRITING,
];

// With fewer known words than this, the wrong options come from the whole vocabulary.
const OPTIONS_MIN = 30;

// The check as the practice pages take it, like a class lesson. The wrong options are other
// words the learner knows, so an unknown one does not give the answer away.
export function checkUnit(
  { id, title, entries }: StartedCheck,
  statuses: WordStatuses,
): PracticeUnit {
  const known = vocabulary.filter(({ w }) => isKnownStatus(statuses[w]));
  return {
    id,
    name: t.checks.title,
    context: title,
    contextLang: 'en',
    back: { to: checkPoolPath(id), children: t.checks.back },
    words: entries,
    pool: known.length < OPTIONS_MIN ? vocabulary : known,
    parts: [entries],
    modes: checkModes,
  };
}
