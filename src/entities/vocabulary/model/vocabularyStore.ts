import {
  appStore,
  isRecord,
  isTime,
  mergeRecords,
  useStoredValue,
} from '@/shared/lib/index.ts';
import {
  CHECK_STAGES,
  CHECK_WAIT_HOURS,
  type CheckStage,
} from '@/shared/config/index.ts';

// The statuses a learner may set; those after Known are only earned, by a check.
export const handStatuses = ['new', 'learning', 'known'] as const;
export type HandStatus = (typeof handStatuses)[number];
// In the order a word goes through them.
export const wordStatuses = [...handStatuses, ...CHECK_STAGES] as const;
export type WordStatus = (typeof wordStatuses)[number];
export type WordStatuses = Partial<Record<string, WordStatus>>;

const rankOf = (status: WordStatus | undefined) =>
  wordStatuses.indexOf(status ?? 'new');
// Known, or further along: whatever counts the words a learner knows asks this.
export const isKnownStatus = (status: WordStatus | undefined): boolean =>
  rankOf(status) >= rankOf('known');

// The status a word is checked from.
export const checkedFrom = {
  check1: 'known',
  check2: 'check1',
  mastered: 'check2',
} as const satisfies Record<CheckStage, WordStatus>;

// Words missing from the current vocabulary are kept: a gloss that is renamed or removed and
// later restored gets its status back. Pages only show words they look up in `vocabulary`.
// This module does not import the catalogue itself, so a page that only reads statuses
// (Home) does not load every lesson and story with it.
export function normalizeWordStatuses(raw: unknown): WordStatuses {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw).filter(
      ([, status]) =>
        status !== 'new' && wordStatuses.some((one) => one === status),
    ),
  );
}

// When each status was last changed. A time without a status is a word set back to new;
// a status without a time was set before times were kept and counts as 0.
export type WordTimes = Record<string, number>;

export const normalizeWordTimes = (raw: unknown): WordTimes =>
  isRecord(raw)
    ? Object.fromEntries(
        Object.entries(raw).filter((entry): entry is [string, number] =>
          isTime(entry[1]),
        ),
      )
    : {};

// When a word became known and when it passed each check. A status after Known always has the
// dates before it; a word below Known has none.
const datedStatuses = ['known', ...CHECK_STAGES] as const;
export type DatedStatus = (typeof datedStatuses)[number];
export type WordDates = Partial<Record<DatedStatus, number>>;
export type AllWordDates = Partial<Record<string, WordDates>>;

function normalizeDates(raw: unknown): WordDates | undefined {
  if (!isRecord(raw)) return undefined;
  const dates = datedStatuses.flatMap((status): [DatedStatus, number][] => {
    const at = raw[status];
    return isTime(at) ? [[status, at]] : [];
  });
  return dates.length ? Object.fromEntries(dates) : undefined;
}

export const normalizeWordDates = (raw: unknown): AllWordDates =>
  isRecord(raw)
    ? Object.fromEntries(
        Object.entries(raw).flatMap(([word, value]) => {
          const dates = normalizeDates(value);
          return dates ? [[word, dates]] : [];
        }),
      )
    : {};

const HOUR_MS = 3_600_000;
// When a word may be checked for `stage`; undefined while it is not in the status before it.
export function checkReadyAt(
  stage: CheckStage,
  status: WordStatus | undefined,
  dates: WordDates | undefined,
): number | undefined {
  const from = checkedFrom[stage];
  const at = status === from ? dates?.[from] : undefined;
  return at === undefined ? undefined : at + CHECK_WAIT_HOURS[stage] * HOUR_MS;
}

const store = appStore<{
  vocabulary: WordStatuses;
  vocabularyTimes: WordTimes;
  vocabularyDates: AllWordDates;
}>();
const statuses = store.key('vocabulary', normalizeWordStatuses);
const times = store.key('vocabularyTimes', normalizeWordTimes);
const allDates = store.key('vocabularyDates', normalizeWordDates);

export const wordStatusesValue = statuses;
export const wordTimesValue = times;
export const wordDatesValue = allDates;

// All three keys as one map, the way devices exchange them.
export type WordMark = { status: WordStatus; at: number; dates?: WordDates };
export type WordMarks = Record<string, WordMark>;

export const toWordMarks = (
  words: WordStatuses,
  changed: WordTimes,
  dates: AllWordDates = {},
): WordMarks =>
  Object.fromEntries(
    [...new Set([...Object.keys(words), ...Object.keys(changed)])].map(
      (word) => [
        word,
        {
          status: words[word] ?? 'new',
          at: changed[word] ?? 0,
          ...(dates[word] && { dates: dates[word] }),
        },
      ],
    ),
  );

export const normalizeWordMarks = (raw: unknown): WordMarks =>
  isRecord(raw)
    ? Object.fromEntries(
        Object.entries(raw).flatMap(([word, mark]): [string, WordMark][] => {
          if (!isRecord(mark) || !isTime(mark.at)) return [];
          const status = wordStatuses.find((known) => known === mark.status);
          const dates = normalizeDates(mark.dates);
          return status
            ? [[word, { status, at: mark.at, ...(dates && { dates }) }]]
            : [];
        }),
      )
    : {};

const rank = (mark: WordMark) => rankOf(mark.status);

// The earlier of each date: what one device learnt later was true before.
const mergeDates = (a: WordDates, b: WordDates): WordDates =>
  mergeRecords<number>(a, b, Math.min);

// The marks of two devices; of the same word, the one changed last, or of two changed at
// the same moment the one further along. Dates count only since the last change by hand.
export const mergeWordMarks = (
  current: WordMarks,
  incoming: WordMarks,
): WordMarks =>
  mergeRecords(current, incoming, (a, b) => {
    const last = b.at > a.at || (b.at === a.at && rank(b) > rank(a)) ? b : a;
    return a.at === b.at && a.dates && b.dates
      ? { ...last, dates: mergeDates(a.dates, b.dates) }
      : last;
  });

export const wordMarksValue = {
  get: (): WordMarks =>
    toWordMarks(statuses.get(), times.get(), allDates.get()),
  // Times go first: if the browser refuses the second write, the word keeps its old
  // status, and no change is left that other devices would never hear of.
  set(marks: WordMarks): boolean {
    const entries = Object.entries(marks);
    return (
      times.set(
        Object.fromEntries(
          entries.flatMap(([word, { at }]) => (at > 0 ? [[word, at]] : [])),
        ),
      ) &&
      allDates.set(
        Object.fromEntries(
          entries.flatMap(([word, { dates }]) =>
            dates ? [[word, dates]] : [],
          ),
        ),
      ) &&
      statuses.set(
        Object.fromEntries(
          entries.flatMap(([word, { status }]) =>
            status === 'new' ? [] : [[word, status]],
          ),
        ),
      )
    );
  },
};

export const useWordStatuses = () => useStoredValue(statuses);
export const useWordDates = () => useStoredValue(allDates);

// A change by hand. Known starts the wait for the first check again, whatever the word had
// passed before; a word below Known has nothing to wait for.
export function setWordStatus(word: string, status: HandStatus) {
  // Later than the change it replaces, even when that came from a device whose clock is ahead.
  const at = Math.max(Date.now(), (times.get()[word] ?? 0) + 1);
  times.update((all) => ({ ...all, [word]: at }));
  allDates.update((all) => {
    const next = { ...all };
    if (status === 'known') next[word] = { known: at };
    else delete next[word];
    return next;
  });
  statuses.update((all) => {
    const next = { ...all };
    if (status === 'new') delete next[word];
    else next[word] = status;
    return next;
  });
}

// The statuses a word has earned by practice, each with the time of the practice behind it:
// the latest. `knownSince` is the earliest time it was known, missing when that was before
// times were kept.
export type EarnedStatus = Partial<
  Record<'learning' | 'known' | 'knownSince', number>
>;

// Since when a word is known: the first practice that earned it, or if a change by hand (at
// `setAt`) came after that, the practice since or else the change itself. With nothing to
// tell it by, today.
function knownDate(
  { known, knownSince }: EarnedStatus,
  setAt: number | undefined,
  now: number,
): number {
  if (setAt === undefined) return Math.min(knownSince ?? now, now);
  const at = [knownSince, known].find(
    (time) => time !== undefined && time > setAt,
  );
  return Math.min(at ?? setAt, now);
}

// Moves words up to the statuses they have earned, never down: a known word stays known. One
// set by hand (it has a time) only moves for practice done after that. The time stays as it
// is, so it always means a change by hand: of the same word on two devices such a change
// still wins, and of two earned statuses the one further along (mergeWordMarks). Every known
// word without a date gets one, also those known before the dates were kept.
export function raiseWordStatuses(
  earned: ReadonlyMap<string, EarnedStatus>,
  now = Date.now(),
) {
  const current = statuses.get();
  const changed = times.get();
  const raised: WordStatuses = {};
  for (const [word, practice] of earned) {
    const setAt = changed[word];
    const has = (status: 'learning' | 'known') => {
      const at = practice[status];
      return at !== undefined && (setAt === undefined || at > setAt);
    };
    if (isKnownStatus(current[word])) continue;
    if (has('known')) raised[word] = 'known';
    else if (!current[word] && has('learning')) raised[word] = 'learning';
  }
  const next = { ...current, ...raised };
  const dates = allDates.get();
  const dated = Object.keys(next)
    .filter((word) => next[word] === 'known' && !dates[word])
    .map((word) => [
      word,
      { known: knownDate(earned.get(word) ?? {}, changed[word], now) },
    ]);
  // Dates go first, so that a status is never seen without its date.
  if (dated.length)
    allDates.update((all) => ({
      ...all,
      ...(Object.fromEntries(dated) as AllWordDates),
    }));
  if (Object.keys(raised).length) statuses.set(next);
}

// A word that got through a check, started at `startedAt` and passed at `at`.
export type PassedCheck = {
  word: string;
  stage: CheckStage;
  startedAt: number;
  at: number;
};

// Gives words the statuses of the checks they passed. A check counts only for a word still in
// the status it was checked from, and not once that was changed by hand after the start.
// Statuses and dates are stored apart, so storage may have refused the date alone: a word
// already in the status then gets it from the check, or its next one would never open.
export function passWordChecks(passed: readonly PassedCheck[]) {
  const nextStatuses = { ...statuses.get() };
  const nextDates = { ...allDates.get() };
  const changed = times.get();
  let changes = 0;
  const inOrder = [...passed].sort((a, b) => a.at - b.at);
  for (const { word, stage, startedAt, at } of inOrder) {
    if ((changed[word] ?? 0) > startedAt) continue;
    const undated = nextStatuses[word] === stage && !nextDates[word]?.[stage];
    if (nextStatuses[word] !== checkedFrom[stage] && !undated) continue;
    nextStatuses[word] = stage;
    nextDates[word] = { ...nextDates[word], [stage]: at };
    changes++;
  }
  if (!changes) return;
  allDates.set(nextDates);
  statuses.set(nextStatuses);
}
