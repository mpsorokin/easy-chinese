// Spaced repetition (Leitner boxes) for characters and words seen in quizzes. Pure TypeScript.

import { isRecord } from '@/shared/lib/index.ts';

export type SrsEntry = {
  box: number; // 0..SRS_DAYS.length - 1
  due: number; // time it should be reviewed again (Date.now() scale)
};

export const DAY_MS = 86_400_000;
// Days until the next review for each box.
export const SRS_DAYS = [0, 1, 3, 7, 14, 30] as const;
export const TOP_BOX = SRS_DAYS.length - 1;

// A wrong answer sends an item back to box 0, due at once. A right answer moves it up one
// box, but only when it was due: answering the same item twice in a session counts once.
export function srsAnswer(
  prev: SrsEntry | undefined,
  right: boolean,
  now: number,
): SrsEntry {
  if (!right) return { box: 0, due: now };
  if (prev && prev.due > now) return prev;
  const box = prev ? Math.min(prev.box + 1, TOP_BOX) : 1;
  return { box, due: now + SRS_DAYS[box]! * DAY_MS };
}

// When the answer that put an item in its box was given.
export const answeredAt = ({ box, due }: SrsEntry) =>
  due - SRS_DAYS[box]! * DAY_MS;

// The entry of an item two devices have: the one answered last, or of two answered at the
// same moment the one to review sooner. The same from either side.
export function mergeSrs(a: SrsEntry, b: SrsEntry): SrsEntry {
  const later = answeredAt(b) - answeredAt(a);
  return later > 0 || (later === 0 && b.box < a.box) ? b : a;
}

// Items due for review, the longest overdue first.
export function dueItems(
  srs: Readonly<Record<string, SrsEntry>>,
  now: number,
): string[] {
  return Object.entries(srs)
    .filter(([, e]) => e.due <= now)
    .sort((a, b) => a[1].due - b[1].due)
    .map(([item]) => item);
}

export const isSrsEntry = (x: unknown): x is SrsEntry => {
  if (!isRecord(x)) return false;
  return (
    typeof x.box === 'number' &&
    Number.isInteger(x.box) &&
    x.box >= 0 &&
    x.box <= TOP_BOX &&
    typeof x.due === 'number' &&
    x.due >= 0
  );
};
