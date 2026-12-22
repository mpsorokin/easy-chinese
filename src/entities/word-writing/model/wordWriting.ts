// "Write the word" practice: a series of repetitions of a whole word, kept per word in a
// journal of attempts. Pure logic: the functions change the journal they are given (a
// draft copy made by the store) and never touch storage themselves.
import type { Grade } from '@/shared/content/index.ts';

// Outline visibility of each repetition: traced, faint, then from memory.
export const WORD_WRITING_OUTLINES = [0.7, 0.25, 0, 0, 0, 0, 0, 0] as const;
// The shorter series started from a word in a story; it is not graded.
const READING_WRITING_OUTLINES = [0.7, 0.25, 0, 0] as const;
// The copybook of a class: each word four times, its characters in turn. Words of one
// character and of several keep their own modes, so earlier series still resume.
const CLASS_WRITING_OUTLINES = [0.7, 0.25, 0, 0] as const;

// Clean repetitions from memory needed for three and two stars.
const CLEAN_FOR_THREE_STARS = 5;
const CLEAN_FOR_TWO_STARS = 3;

// Finished and abandoned attempts kept per word (the active one and the best grade are
// always kept), and quiz rounds remembered per attempt.
const MAX_PAST_ATTEMPTS = 30;
const MAX_ROUNDS = 10;

export const WORD_WRITING_MODES = [
  'standard',
  'reading',
  'class-character',
  'class-word',
] as const;
export type WordWritingMode = (typeof WORD_WRITING_MODES)[number];

const OUTLINES: Record<WordWritingMode, readonly number[]> = {
  standard: WORD_WRITING_OUTLINES,
  reading: READING_WRITING_OUTLINES,
  'class-character': CLASS_WRITING_OUTLINES,
  'class-word': CLASS_WRITING_OUTLINES,
};

export const writingOutlines = (mode: WordWritingMode = 'standard') =>
  OUTLINES[mode];

type WritingPass = {
  // Stroke mistakes of each character of the word, in order.
  mistakes: number[];
  // The stroke order was shown during the pass.
  assisted: boolean;
  completedAt: number;
};

export type WordWritingAttempt = {
  id: number;
  mode: WordWritingMode;
  startedAt: number;
  // Quiz rounds that showed this attempt, so a round resumes its own finished result.
  rounds: string[];
  passes: WritingPass[];
  current: Pick<WritingPass, 'mistakes' | 'assisted'>;
  completedAt?: number;
  abandonedAt?: number;
  grade?: Grade;
};

export type WordWritingJournal = {
  word: string;
  attempts: WordWritingAttempt[];
};

export type WritingStatus = 'new' | 'known' | 'learned';

// Where the writer is: a late callback for an older position is ignored.
export type WritingPosition = { id: number; pass: number; character: number };

export type WritingAction = 'show' | { mistakes: number };

const emptyPass = () => ({ mistakes: [], assisted: false });
const isActive = (attempt: WordWritingAttempt) =>
  attempt.completedAt === undefined && attempt.abandonedAt === undefined;

const lastCompleted = (
  journal: WordWritingJournal,
  mode: WordWritingMode,
  round?: string,
) =>
  journal.attempts
    .filter(
      (attempt) =>
        attempt.mode === mode &&
        attempt.completedAt !== undefined &&
        (!round || attempt.rounds.includes(round)),
    )
    .at(-1);

function addRound(attempt: WordWritingAttempt, round: string | undefined) {
  if (!round || attempt.rounds.includes(round)) return;
  attempt.rounds.push(round);
  attempt.rounds.splice(0, attempt.rounds.length - MAX_ROUNDS);
}

// Drops attempts that hold no writing, then the oldest past attempts beyond the limit.
function prune(journal: WordWritingJournal) {
  const past = journal.attempts.filter(
    (attempt) =>
      !isActive(attempt) &&
      (attempt.passes.length > 0 || attempt.completedAt !== undefined),
  );
  const best = bestAttempt(journal);
  const kept = new Set(past.slice(-MAX_PAST_ATTEMPTS));
  if (best) kept.add(best);
  journal.attempts = journal.attempts.filter(
    (attempt) => isActive(attempt) || kept.has(attempt),
  );
}

// How far an attempt got: a finished one beats an abandoned one, then the writing done.
const reached = (attempt: WordWritingAttempt) => [
  Number(attempt.completedAt !== undefined),
  Number(attempt.abandonedAt !== undefined),
  attempt.passes.length,
  attempt.current.mistakes.length,
];

function gotFurther(a: WordWritingAttempt, b: WordWritingAttempt) {
  const other = reached(b);
  const at = reached(a).findIndex((value, i) => value !== other[i]);
  return at >= 0 && reached(a)[at]! > other[at]!;
}

// The journals of one word from two devices: every attempt once, in time order. An attempt
// is known by its mode and start. Of several unfinished ones in a mode only the last goes
// on; the others are abandoned.
export function mergeJournals(
  current: WordWritingJournal,
  incoming: WordWritingJournal,
): WordWritingJournal {
  const byStart = new Map<string, WordWritingAttempt>();
  for (const attempt of [...current.attempts, ...incoming.attempts]) {
    const key = `${attempt.mode}:${attempt.startedAt}`;
    const saved = byStart.get(key);
    if (!saved || gotFurther(attempt, saved)) byStart.set(key, attempt);
  }
  const attempts = [...byStart.values()].sort(
    (a, b) => a.startedAt - b.startedAt,
  );
  const active = new Map(
    attempts.filter(isActive).map((attempt) => [attempt.mode, attempt]),
  );
  const journal: WordWritingJournal = {
    word: current.word,
    attempts: attempts.map((attempt) =>
      isActive(attempt) && active.get(attempt.mode) !== attempt
        ? { ...attempt, abandonedAt: attempt.startedAt }
        : attempt,
    ),
  };
  prune(journal);
  return {
    ...journal,
    attempts: journal.attempts.map((attempt, i) => ({ ...attempt, id: i + 1 })),
  };
}

export const activeWriting = (
  journal: WordWritingJournal,
  mode: WordWritingMode = 'standard',
) =>
  journal.attempts.find(
    (attempt) => attempt.mode === mode && isActive(attempt),
  );

const newAttempt = (
  journal: WordWritingJournal,
  mode: WordWritingMode,
  now: number,
  rounds: readonly string[] = [],
): WordWritingAttempt => ({
  id: (journal.attempts.at(-1)?.id ?? 0) + 1,
  mode,
  startedAt: now,
  rounds: [...rounds],
  passes: [],
  current: emptyPass(),
});

// The attempt to show, without changing the journal: the unfinished one, else the last one
// finished in this round, else the new one that openWriting would start.
export const shownWriting = (
  journal: WordWritingJournal,
  round: string | undefined,
  mode: WordWritingMode,
) =>
  activeWriting(journal, mode) ??
  lastCompleted(journal, mode, round) ??
  newAttempt(journal, mode, 0);

// Stores the attempt shownWriting picks (and that it was shown in `round`). `restart`
// abandons the unfinished attempt and always starts a new one.
export function openWriting(
  journal: WordWritingJournal,
  round: string | undefined,
  now: number,
  restart: boolean,
  mode: WordWritingMode = 'standard',
): WordWritingAttempt {
  const active = activeWriting(journal, mode);
  const selected = active ?? lastCompleted(journal, mode, round);
  if (selected && !restart) {
    addRound(selected, round);
    return selected;
  }
  if (active) active.abandonedAt = now;
  const attempt = newAttempt(journal, mode, now, active?.rounds);
  addRound(attempt, round);
  journal.attempts.push(attempt);
  prune(journal);
  return attempt;
}

export function wordWritingScore(attempt: WordWritingAttempt) {
  const outlines = writingOutlines(attempt.mode);
  const independent = attempt.passes.filter(
    (_, index) => outlines[index] === 0,
  );
  const clean = independent.filter(
    (pass) => !pass.assisted && pass.mistakes.every((n) => n === 0),
  ).length;
  // A class series has two passes from memory: both clean for three stars, one for two.
  const [forThree, forTwo] =
    attempt.mode === 'standard'
      ? [CLEAN_FOR_THREE_STARS, CLEAN_FOR_TWO_STARS]
      : [independent.length, 1];
  const grade: Grade =
    clean >= forThree && independent.every((pass) => !pass.assisted)
      ? 3
      : clean >= forTwo
        ? 2
        : 1;
  return {
    grade,
    clean,
    independentTotal: independent.length,
    mistakes: attempt.passes.reduce(
      (total, pass) => total + pass.mistakes.reduce((sum, n) => sum + n, 0),
      0,
    ),
  };
}

// Records a written character (or that the stroke order was shown) at `position`. Returns
// the updated attempt, or undefined when the position is stale.
export function updateWriting(
  journal: WordWritingJournal,
  position: WritingPosition,
  now: number,
  action: WritingAction,
) {
  const attempt = journal.attempts.find(
    (item) => item.id === position.id && isActive(item),
  );
  if (
    !attempt ||
    attempt.passes.length !== position.pass ||
    attempt.current.mistakes.length !== position.character
  )
    return undefined;
  if (action === 'show') {
    attempt.current.assisted = true;
    return attempt;
  }
  attempt.current.mistakes.push(action.mistakes);
  if (attempt.current.mistakes.length === [...journal.word].length) {
    attempt.passes.push({ ...attempt.current, completedAt: now });
    attempt.current = emptyPass();
    if (attempt.passes.length === writingOutlines(attempt.mode).length) {
      attempt.completedAt = now;
      if (attempt.mode !== 'reading')
        attempt.grade = wordWritingScore(attempt).grade;
    }
  }
  return attempt;
}

// Only the full series counts for a word's best grade and status: the shorter ones are
// graded just to score their round.
function bestAttempt(journal: WordWritingJournal) {
  let best: WordWritingAttempt | undefined;
  for (const attempt of journal.attempts)
    if (
      attempt.mode === 'standard' &&
      attempt.grade &&
      attempt.grade > (best?.grade ?? 0)
    )
      best = attempt;
  return best;
}

export const bestWritingGrade = (journal: WordWritingJournal | undefined) =>
  journal && bestAttempt(journal)?.grade;

export function writingStatus(
  journal: WordWritingJournal | undefined,
): WritingStatus {
  const attempts = journal?.attempts ?? [];
  if (
    attempts.some(
      (attempt) => attempt.mode === 'standard' && attempt.grade === 3,
    )
  )
    return 'learned';
  return attempts.some((attempt) => attempt.passes.length > 0)
    ? 'known'
    : 'new';
}

// Counts for the stats page.
export function writingSummary(journals: Iterable<WordWritingJournal>) {
  const summary = { known: 0, learned: 0, completed: 0 };
  for (const journal of journals) {
    const status = writingStatus(journal);
    if (status !== 'new') summary[status]++;
    summary.completed += journal.attempts.filter(
      (attempt) => attempt.completedAt !== undefined,
    ).length;
  }
  return summary;
}
