// Texts the learner hands in. A text never changes once it is handed in: a corrected version
// is a new one that names the text it corrects. Pure data.
import {
  ERROR_CATEGORIES,
  isScores,
  type Assessment,
  type WritingError,
} from '@/entities/grammar/model/assessment.ts';
import { normalizeAnswer } from '@/entities/exercise/@x/grammar.ts';
import { unitCard } from '@/entities/grammar/model/curriculum.ts';
import { isRecord, isTime, mergeRecords } from '@/shared/lib/index.ts';

export type Submission = {
  id: string; // "unit-1:w-3f9k2c7a"
  unit: string;
  text: string;
  at: number;
  revisionOf?: string;
  assessments: readonly Assessment[]; // the oldest first
};
export type Writings = Readonly<Record<string, Submission>>;

export const MAX_TEXT = 1500;
const ID = /^(unit-\d+):w-[a-z\d]{8}$/;

export const newSubmissionId = (unit: string) =>
  `${unit}:w-${[...crypto.getRandomValues(new Uint8Array(8))]
    .map((n) => (n % 36).toString(36))
    .join('')}`;

// "w-3f9k2c7a", as the address of its page has it.
export const submissionSlug = (id: string) => id.split(':')[1] ?? '';
export const submissionId = (unit: string, slug: string | undefined) =>
  `${unit}:${slug ?? ''}`;

// The shortest sentence has three characters: 我付钱.
const MIN_SENTENCE = 3;

const hanCount = (text: string) =>
  (text.match(/\p{Script=Han}/gu) ?? []).length;

// The sentences of a text that count: whole ones, each once. The others are `ignored`.
// A full stop may be a Latin one too, but not the one inside 7.30. Digits tell sentences
// apart (7点, 8点) but do not make a short one longer.
export function countSentences(text: string) {
  const sentences = text
    .split(/[。．｡！？!?\n]+|\.(?!\d)/u)
    .filter((sentence) => hanCount(sentence) > 0);
  const counted = new Set(
    sentences
      .filter((sentence) => hanCount(sentence) >= MIN_SENTENCE)
      .map((sentence) => normalizeAnswer(sentence)),
  ).size;
  return { counted, ignored: sentences.length - counted };
}

export const unitSubmissions = (writings: Writings, unit: string) =>
  Object.values(writings)
    .filter((submission) => submission.unit === unit)
    .sort((a, b) => b.at - a.at);

const isText = (x: unknown): x is string => typeof x === 'string';

const isError = (x: unknown): x is WritingError =>
  isRecord(x) &&
  isText(x.original) &&
  isText(x.correction) &&
  ERROR_CATEGORIES.some((category) => category === x.category) &&
  (x.rule === undefined || isText(x.rule)) &&
  isText(x.explanation);

const isAssessment = (x: unknown): x is Assessment =>
  isRecord(x) &&
  isTime(x.at) &&
  isScores(x.scores) &&
  Array.isArray(x.errors) &&
  x.errors.every(isError) &&
  isText(x.correctedText) &&
  isText(x.summary);

function readSubmission(id: string, x: unknown): Submission | undefined {
  const unit = ID.exec(id)?.[1];
  if (!unit || !isRecord(x) || !isText(x.text) || !isTime(x.at))
    return undefined;
  return {
    id,
    unit,
    text: x.text,
    at: x.at,
    ...(isText(x.revisionOf) &&
      ID.test(x.revisionOf) && { revisionOf: x.revisionOf }),
    assessments: Array.isArray(x.assessments)
      ? x.assessments.filter(isAssessment)
      : [],
  };
}

export function normalizeWritings(raw: unknown): Writings {
  if (!isRecord(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw).flatMap(([id, value]) => {
      const submission = readSubmission(id, value);
      return submission ? [[id, submission] as const] : [];
    }),
  );
}

// The same text on two devices, with the assessments of both.
export const mergeWritings = (
  current: Writings,
  incoming: Writings,
): Writings =>
  mergeRecords(current, incoming, (a, b) => ({
    ...a,
    assessments: [
      ...new Map(
        [...a.assessments, ...b.assessments].map((one) => [one.at, one]),
      ).values(),
    ].sort((x, y) => x.at - y.at),
  }));

// The text with a piece put in place of what is selected; undefined when it would be longer
// than a text may be: cutting it would take the end of what the learner wrote.
export function insertPiece(
  text: string,
  piece: string,
  from: number,
  to: number,
): string | undefined {
  const next = text.slice(0, from) + piece + text.slice(to);
  return next.length <= MAX_TEXT ? next : undefined;
}

// Texts not handed in yet, by unit. They stay on the device.
export type Draft = { text: string; revisionOf?: string };
export type Drafts = Readonly<Record<string, Draft>>;

// Asks the plan of the course (curriculum.ts), not units.ts: the sync brings this module to
// the first page, and the exercises of every unit would come with it.
export function normalizeDrafts(raw: unknown): Drafts {
  if (!isRecord(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw).flatMap(([unit, x]) =>
      unitCard(unit) && isRecord(x) && isText(x.text)
        ? [
            [
              unit,
              {
                text: x.text,
                ...(isText(x.revisionOf) && { revisionOf: x.revisionOf }),
              },
            ] as const,
          ]
        : [],
    ),
  );
}
