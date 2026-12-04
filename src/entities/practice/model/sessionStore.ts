// Unfinished work, so leaving a page mid-way and coming back resumes it: the questions and
// answers of a quiz round, and the step reached in a lesson's dialogues. Stored under one
// key, `hanzi:sessions`; old entries are dropped.
import { useSyncExternalStore } from 'react';
import type { Question } from '@/entities/practice/model/types.ts';
import { createStore, isRecord } from '@/shared/lib/index.ts';

export type QuizAnswer = { right: boolean; reveal: string };

type SavedQuiz = {
  questions: Question[];
  answers: QuizAnswer[];
  at: number;
  roundId?: string;
};
type SavedStory = { step: number; total: number; at: number };

export type Sessions = {
  quiz: Record<string, SavedQuiz>;
  story: Record<string, SavedStory>;
};

type SessionStorage = { sessions: Sessions };

// Unfinished work older than this is forgotten. A round with "Write the word" questions
// lives longer: its words keep their saved series (see wordWriting.ts) that long.
export const SESSION_TTL_MS = 14 * 86_400_000;
export const WRITING_SESSION_TTL_MS = 90 * 86_400_000;
const MAX_QUIZZES = 30;

const isStr = (x: unknown): x is string => typeof x === 'string';
const isStrs = (x: unknown): x is string[] =>
  Array.isArray(x) && x.every(isStr);
const isInts = (x: unknown): x is number[] =>
  Array.isArray(x) && x.every((n) => Number.isInteger(n) && n >= 0);

// Enough checking that the quiz screens can render a stored question.
export function isQuestion(x: unknown): x is Question {
  if (!isRecord(x) || !isStr(x.prompt) || !isStr(x.reveal)) return false;
  if (x.kind === 'choice')
    return (
      isStrs(x.options) &&
      Number.isInteger(x.answer) &&
      (x.answer as number) >= 0 &&
      (x.answer as number) < x.options.length
    );
  if (x.kind === 'build')
    return (
      isStr(x.mode) &&
      isStrs(x.cells) &&
      isInts(x.blanks) &&
      x.blanks.every((b) => b < (x.cells as string[]).length) &&
      isStrs(x.tiles) &&
      (x.tileLang === 'zh' || x.tileLang === 'pinyin')
    );
  if (x.kind === 'write')
    return (
      isStr(x.hint) &&
      isStr(x.answer) &&
      x.answer.length > 0 &&
      isRecord(x.audio) &&
      isStr(x.audio.text)
    );
  return false;
}

const isAnswer = (x: unknown): x is QuizAnswer =>
  isRecord(x) && typeof x.right === 'boolean' && isStr(x.reveal);

function normalizeQuiz(raw: unknown, now: number): SavedQuiz | undefined {
  if (!isRecord(raw) || typeof raw.at !== 'number') return undefined;
  const { questions, answers } = raw;
  if (!Array.isArray(questions) || !questions.length) return undefined;
  if (!questions.every(isQuestion)) return undefined;
  if (!Array.isArray(answers) || !answers.every(isAnswer)) return undefined;
  // A finished round is not resumed.
  if (answers.length >= questions.length) return undefined;
  const roundId =
    isStr(raw.roundId) && questions.some((q) => q.kind === 'write')
      ? raw.roundId
      : undefined;
  const ttl = roundId ? WRITING_SESSION_TTL_MS : SESSION_TTL_MS;
  if (now - raw.at > ttl) return undefined;
  return {
    questions,
    answers,
    at: raw.at,
    ...(roundId && { roundId }),
  };
}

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
    if (n !== undefined && k.length <= 64) out.push([k, n]);
  }
  return Object.fromEntries(out);
};

const normalizeSessions =
  (now: number) =>
  (raw: unknown): Sessions => ({
    quiz: pick(isRecord(raw) ? raw.quiz : undefined, normalizeQuiz, now),
    story: pick(isRecord(raw) ? raw.story : undefined, normalizeStory, now),
  });

// One copy per tab (see storage.ts). Entries expire with time, not only with writes, so
// every read checks them against the current time again.
const sessions = createStore<SessionStorage>('hanzi:').key('sessions', (raw) =>
  normalizeSessions(Date.now())(raw),
);

export const loadSessions = (now = Date.now()): Sessions =>
  normalizeSessions(now)(sessions.get());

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

// Saves a round in progress; a finished round (or one with no answers) is removed. A round
// with a `roundId` is kept from the start, so its first word resumes in the same order.
export function saveQuiz(
  key: string,
  questions: Question[],
  answers: QuizAnswer[],
  roundId?: string,
): void {
  update((s) => {
    const quiz = { ...s.quiz };
    delete quiz[key];
    if ((answers.length > 0 || roundId) && answers.length < questions.length)
      quiz[key] = {
        questions,
        answers,
        at: Date.now(),
        ...(roundId && { roundId }),
      };
    // Keep only the most recent rounds.
    const kept = Object.entries(quiz)
      .sort((a, b) => b[1].at - a[1].at)
      .slice(0, MAX_QUIZZES);
    return { ...s, quiz: Object.fromEntries(kept) };
  });
}

export const clearQuiz = (key: string) => saveQuiz(key, [], []);

// The step reached in a lesson's dialogues (step 1 is not worth keeping).
export function saveStory(key: string, step: number, total: number): void {
  update((s) => {
    const story = { ...s.story };
    delete story[key];
    if (step > 1 && step <= total) story[key] = { step, total, at: Date.now() };
    return { ...s, story };
  });
}

// The dialogues were read to the end.
export const clearStory = (key: string) => saveStory(key, 0, 0);
