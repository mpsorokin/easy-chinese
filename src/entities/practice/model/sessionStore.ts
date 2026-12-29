// Unfinished work, so leaving a page mid-way and coming back resumes it: the questions and
// answers of a quiz round, and the step reached in a lesson's dialogues. Stored under one
// key, `hanzi:sessions`; old entries are dropped.
import { useMemo, useSyncExternalStore } from 'react';
import { isQuestion, type Question } from '@/entities/exercise/@x/practice.ts';
import { DAY_MS } from '@/entities/practice/model/srs.ts';
import {
  appStore,
  isCount,
  isRecord,
  mergeRecords,
  useStoredValue,
} from '@/shared/lib/index.ts';

export type QuizAnswer = {
  right: boolean;
  reveal: string;
  skipped?: true;
  given?: string; // what was typed
  picked?: number[]; // the option or tiles chosen, while the feedback waits for Next
  note?: string; // why the answer is right
};

// A typed answer checked but not left yet: the learner is comparing it with the model answer.
export type QuizReview = {
  given: string;
  shown?: true; // asked to see the model answer instead of checking their own
};

type SavedQuiz = {
  questions: Question[];
  answers: QuizAnswer[];
  at: number;
  roundId?: string;
  pendingReveal?: true; // the feedback on the last answer was not left yet
  review?: QuizReview; // of the question after the last answer
  draft?: number[]; // the tiles already placed in the question after the last answer
  elapsed?: number; // ms spent on the round so far; none in rounds saved before it existed
};
type SavedStory = { step: number; total: number; at: number };

export type Sessions = {
  quiz: Record<string, SavedQuiz>;
  story: Record<string, SavedStory>;
};

type SessionStorage = { sessions: Sessions };

// Unfinished work older than this is forgotten. A round with "Write the word" questions
// lives longer: its words keep their saved series (see wordWriting.ts) that long.
export const SESSION_TTL_MS = 14 * DAY_MS;
export const WRITING_SESSION_TTL_MS = 90 * DAY_MS;
const MAX_QUIZZES = 30;
// Longer keys are not stored (nor read back).
const MAX_KEY_LENGTH = 64;

const isAnswer = (x: unknown): x is QuizAnswer =>
  isRecord(x) &&
  typeof x.right === 'boolean' &&
  typeof x.reveal === 'string' &&
  (x.given === undefined || typeof x.given === 'string') &&
  (x.picked === undefined ||
    (Array.isArray(x.picked) && x.picked.every(isCount))) &&
  (x.note === undefined || typeof x.note === 'string') &&
  (x.skipped === undefined || (x.skipped === true && !x.right));

const isReview = (x: unknown): x is QuizReview =>
  isRecord(x) &&
  typeof x.given === 'string' &&
  (x.shown === undefined || x.shown === true);

// Fewer tiles than the question takes: with the last one it is answered.
const isDraft = (x: unknown, question: Question | undefined): x is number[] =>
  question?.kind === 'build' &&
  Array.isArray(x) &&
  x.length > 0 &&
  x.length < question.blanks.length &&
  new Set(x).size === x.length &&
  x.every((tile) => isCount(tile) && tile < question.tiles.length);

function normalizeQuiz(raw: unknown, now: number): SavedQuiz | undefined {
  if (!isRecord(raw) || typeof raw.at !== 'number') return undefined;
  const { questions, answers } = raw;
  if (!Array.isArray(questions) || !questions.length) return undefined;
  if (!questions.every(isQuestion)) return undefined;
  if (!Array.isArray(answers) || !answers.every(isAnswer)) return undefined;
  // Of a finished round only a skipped answer is still shown.
  const pendingReveal =
    raw.pendingReveal === true &&
    answers.length > 0 &&
    (answers.length < questions.length || answers.at(-1)?.skipped === true);
  if (
    answers.length > questions.length ||
    (answers.length === questions.length && !pendingReveal)
  )
    return undefined;
  const roundId = typeof raw.roundId === 'string' ? raw.roundId : undefined;
  const quiz: SavedQuiz = {
    questions,
    answers,
    at: raw.at,
    ...(roundId && { roundId }),
    ...(pendingReveal && { pendingReveal }),
    ...(isReview(raw.review) &&
      questions[answers.length]?.kind === 'text' && { review: raw.review }),
    ...(isDraft(raw.draft, questions[answers.length]) && { draft: raw.draft }),
    ...(isCount(raw.elapsed) && { elapsed: raw.elapsed }),
  };
  return isFresh(quiz, now) ? quiz : undefined;
}

// Whether a valid saved round is still young enough to resume.
const isFresh = (quiz: SavedQuiz, now: number) =>
  now - quiz.at <=
  (quiz.roundId && quiz.questions.some((q) => q.kind === 'write')
    ? WRITING_SESSION_TTL_MS
    : SESSION_TTL_MS);

function normalizeStory(raw: unknown, now: number): SavedStory | undefined {
  if (!isRecord(raw) || typeof raw.at !== 'number') return undefined;
  if (now - raw.at > SESSION_TTL_MS) return undefined;
  const { step, total } = raw;
  if (!Number.isInteger(step) || !Number.isInteger(total)) return undefined;
  if ((step as number) < 1 || (step as number) > (total as number))
    return undefined;
  return { step: step as number, total: total as number, at: raw.at };
}

const pick = <T>(
  raw: unknown,
  norm: (v: unknown, now: number) => T | undefined,
  now: number,
): Record<string, T> => {
  if (!isRecord(raw)) return {};
  const out: [string, T][] = [];
  for (const [k, v] of Object.entries(raw)) {
    const n = norm(v, now);
    if (n !== undefined && k.length <= MAX_KEY_LENGTH) out.push([k, n]);
  }
  return Object.fromEntries(out);
};

export function normalizeSessions(raw: unknown, now = Date.now()): Sessions {
  return {
    quiz: pick(isRecord(raw) ? raw.quiz : undefined, normalizeQuiz, now),
    story: pick(isRecord(raw) ? raw.story : undefined, normalizeStory, now),
  };
}

// One copy per tab (see storage.ts). Entries expire with time, not only with writes, so
// every read checks them against the current time again.
const sessions = appStore<SessionStorage>().key('sessions', (raw) =>
  normalizeSessions(raw),
);

export const sessionsValue = sessions;

const filterValues = <T>(
  record: Record<string, T>,
  keep: (value: T) => boolean,
): Record<string, T> =>
  Object.fromEntries(Object.entries(record).filter(([, value]) => keep(value)));

// The stored value is already valid; only the age of its entries changes with time, so a
// read drops what has expired since without checking every question again.
const freshSessions = ({ quiz, story }: Sessions, now = Date.now()) => ({
  quiz: filterValues(quiz, (entry) => isFresh(entry, now)),
  story: filterValues(story, (entry) => now - entry.at <= SESSION_TTL_MS),
});

export const loadSessions = (now = Date.now()): Sessions =>
  freshSessions(sessions.get(), now);

// The same, kept up to date while the page is open: a round can go on in another tab.
export function useSessions(): Sessions {
  const stored = useStoredValue(sessions);
  return useMemo(() => freshSessions(stored), [stored]);
}

// Only the most recent rounds are kept.
const latestQuizzes = (quiz: Sessions['quiz']): Sessions['quiz'] =>
  Object.fromEntries(
    Object.entries(quiz)
      .sort((a, b) => b[1].at - a[1].at)
      .slice(0, MAX_QUIZZES),
  );

// The unfinished work of two devices; of the same round or story, the later one.
export function mergeSessions(current: Sessions, incoming: Sessions): Sessions {
  const later = <T extends { at: number }>(a: T, b: T) => (b.at > a.at ? b : a);
  return {
    quiz: latestQuizzes(mergeRecords(current.quiz, incoming.quiz, later)),
    story: mergeRecords(current.story, incoming.story, later),
  };
}

function update(change: (s: Sessions) => Sessions) {
  sessions.set(change(loadSessions()));
}

// The dialogue step saved for `key`, kept up to date while the page is open.
export function useSavedStoryStep(key: string): number | undefined {
  return useSyncExternalStore(
    sessions.subscribe,
    () => normalizeStory(sessions.get().story[key], Date.now())?.step,
  );
}

export const loadQuiz = (key: string): SavedQuiz | undefined =>
  loadSessions().quiz[key];

// Keep a round once it has an answer, or one being put together or reviewed, through any
// pending feedback. A writing round is kept from the start, so its first word resumes in the
// same order.
export function saveQuiz(
  key: string,
  questions: Question[],
  answers: QuizAnswer[],
  roundId?: string,
  pendingReveal?: true,
  elapsed?: number,
  review?: QuizReview,
  draft?: readonly number[],
): void {
  update((s) => {
    const quiz = { ...s.quiz };
    delete quiz[key];
    if (
      key.length <= MAX_KEY_LENGTH &&
      questions.length &&
      (answers.length > 0 ||
        review ||
        draft?.length ||
        (roundId && questions.some((q) => q.kind === 'write'))) &&
      (answers.length < questions.length || pendingReveal)
    )
      quiz[key] = {
        questions,
        answers,
        at: Date.now(),
        ...(roundId && { roundId }),
        ...(pendingReveal && { pendingReveal }),
        ...(review && { review }),
        ...(draft?.length && { draft: [...draft] }),
        ...(elapsed !== undefined && { elapsed }),
      };
    return { ...s, quiz: latestQuizzes(quiz) };
  });
}

export const clearQuiz = (key: string) => saveQuiz(key, [], []);

// Only the time spent on a saved round, when it is left between two answers. Nothing is
// written once the round is finished or replaced (also in another tab).
export function saveQuizTime(
  key: string,
  roundId: string,
  elapsed: number,
): void {
  const saved = loadQuiz(key);
  if (saved?.roundId !== roundId || (saved.elapsed ?? 0) >= elapsed) return;
  update((s) => ({
    ...s,
    quiz: { ...s.quiz, [key]: { ...saved, elapsed } },
  }));
}

// The step reached in a lesson's dialogues (step 1 is not worth keeping).
export function saveStory(key: string, step: number, total: number): void {
  update((s) => {
    const story = { ...s.story };
    delete story[key];
    if (key.length <= MAX_KEY_LENGTH && step > 1 && step <= total)
      story[key] = { step, total, at: Date.now() };
    return { ...s, story };
  });
}

// The dialogues were read to the end.
export const clearStory = (key: string) => saveStory(key, 0, 0);

// Ties the handwriting of a round to it.
export const newRoundId = () =>
  crypto.getRandomValues(new Uint32Array(4)).join('-');
