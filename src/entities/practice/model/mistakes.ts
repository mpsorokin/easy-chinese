// The words missed in the rounds of a class, a story, a radical or a check: one entry per word, kept
// under '<scope>:<word>' ('class:5:做'). A grammar unit keeps its exercises the same way, by id
// ('grammar:unit-1:swap-3'), and what was missed by ear apart ('grammar:unit-1:后天@ear').
// Why or how it was missed is not kept otherwise. A word leaves the list once it has passed
// every type of exercise (pages/mistakes).
import { withoutEar } from '@/entities/exercise/@x/practice.ts';
import { isRecord, isTime, mergeRecords } from '@/shared/lib/index.ts';

export type Mistake = {
  at: number; // when the word was put on the list
  // When it was worked through. Such an entry stays, so that syncing with a device that
  // still has the word waiting does not bring it back.
  doneAt?: number;
};

export type Mistakes = Record<string, Mistake>;

// A scope owns a list. The source of a round begins with it: 'class:3:zh-en:1',
// 'class:boss-4:zh-en:1'.
export const classMistakeSource = (lesson: number | string) =>
  `class:${lesson}`;
export const isClassSource = (source: string) =>
  source.startsWith(classMistakeSource(''));
export const storyMistakeSource = (story: string) => `story:${story}`;
export const checkMistakeSource = (pool: string) => `check:${pool}`;
export const grammarMistakeSource = (unit: string) => `grammar:${unit}`;
// What the queues of a unit's mistakes are saved under, in place of its scope: rounds saved
// before the mistakes were written stay under the scope's own name.
export const grammarMistakeQueues = (unit: string) =>
  `${grammarMistakeSource(unit)}:written`;
// A round of a unit is saved under this (sessionStore.ts), and read back from it.
export const grammarRoundSession = (
  unit: string,
  session: string,
  part: number,
) => `${grammarMistakeSource(unit)}:${session}:${part}`;
export function parseGrammarRound(key: string) {
  const [, unit, session, part] =
    /^grammar:([^:]+):([^:]+):(\d+)$/.exec(key) ?? [];
  return unit && session ? { unit, session, part: Number(part) } : undefined;
}
// The same as entities/radical's radicalKey: radical quiz rounds are kept under it.
export const radicalMistakeSource = (radical: string) => `radical:${radical}`;

// Where the unfinished queues of a scope's mistakes are saved (sessionStore.ts): each in a
// slot of its own, whatever its number on the list, which changes as others are finished.
export const mistakesSession = (scope: string, slot = 1) =>
  `${scope}:mistakes${slot > 1 ? `:${slot}` : ''}`;
// The saved ones, by session key.
export const mistakesSessions = <T>(quiz: Record<string, T>, scope: string) =>
  Object.entries(quiz).filter(
    ([key]) =>
      key === mistakesSession(scope) ||
      key.startsWith(`${mistakesSession(scope)}:`),
  );

// Only grammar keeps what was missed by ear apart. (No lookbehind: older Safari has none.)
const KEY =
  /^(?!(?!grammar:).*@ear$)((?:class:(?:boss-)?\d+|story:[a-z\d-]+|radical:[a-z\d-]+|check:[a-z\d-]+|grammar:unit-\d+)):((?:\p{Script=Han}+(?:、\p{Script=Han}+)*|[a-z]+-\d+)(?:@ear)?)$/u;

const mistakeKey = (source: string, item: string) =>
  `${source.split(':').slice(0, 2).join(':')}:${item}`;

type Entry = Mistake & { owner: string; item: string };
type Index = { all: readonly Entry[]; byScope: ReadonlyMap<string, Entry[]> };

// The entries of a list by scope. After every answer each lesson, story and check asks for its
// own (app/earnedStatuses.ts), so the keys are read once per list: a change makes a new list
// and never touches the old one.
const indexes = new WeakMap<Mistakes, Index>();

function indexOf(mistakes: Mistakes): Index {
  const known = indexes.get(mistakes);
  if (known) return known;
  const all: Entry[] = [];
  const byScope = new Map<string, Entry[]>();
  for (const [key, mistake] of Object.entries(mistakes)) {
    const [, owner, item] = KEY.exec(key) ?? [];
    if (!owner || !item) continue;
    const entry = { owner, item, ...mistake };
    all.push(entry);
    const own = byScope.get(owner);
    if (own) own.push(entry);
    else byScope.set(owner, [entry]);
  }
  const index = { all, byScope };
  indexes.set(mistakes, index);
  return index;
}

// The entries of one scope, or of all, with their words.
function entriesOf(
  mistakes: Mistakes | undefined,
  scope?: string,
): readonly Entry[] {
  if (!mistakes) return [];
  const { all, byScope } = indexOf(mistakes);
  return scope === undefined ? all : (byScope.get(scope) ?? []);
}

// The words still to work through, the longest waiting first.
export const pendingItems = (
  mistakes: Mistakes | undefined,
  scope?: string,
): string[] =>
  entriesOf(mistakes, scope)
    .filter(({ doneAt }) => doneAt === undefined)
    .sort((a, b) => a.at - b.at)
    .map(({ item }) => item);

// The words worked through and not missed again, the latest first.
export const doneItems = (
  mistakes: Mistakes | undefined,
  scope: string,
): string[] =>
  entriesOf(mistakes, scope)
    .filter(({ doneAt }) => doneAt !== undefined)
    .sort((a, b) => b.doneAt! - a.doneAt!)
    .map(({ item }) => item);

// When a word was worked through; undefined while it waits or when it was never missed.
export const mistakeDoneAt = (
  mistakes: Mistakes | undefined,
  scope: string,
  item: string,
): number | undefined => mistakes?.[mistakeKey(scope, item)]?.doneAt;

// Every word ever missed in the rounds of one scope, worked through or not.
export const missedItems = (
  mistakes: Mistakes | undefined,
  scope: string,
): string[] => entriesOf(mistakes, scope).map(({ item }) => item);

// Every word ever missed, in any scope, and when its entry last changed.
export const missedTimes = (mistakes: Mistakes | undefined) =>
  entriesOf(mistakes).map(({ item, at, doneAt }) => ({
    item: withoutEar(item),
    at: Math.max(at, doneAt ?? 0),
  }));

// The entries of a lesson waiting in its mistakes, the longest waiting first. Words no
// longer among the entries (the lesson's data changed) are left out, so every count and
// list of the lesson agrees.
export function pendingEntries<T>(
  mistakes: Mistakes | undefined,
  scope: string,
  entries: readonly T[],
  itemOf: (entry: T) => string,
): T[] {
  const byItem = new Map(entries.map((e) => [itemOf(e), e]));
  return pendingItems(mistakes, scope).flatMap(
    (item) => byItem.get(item) ?? [],
  );
}

// Puts a word on the list of its scope. A word already waiting there stays as it is.
export function recordMistake(
  mistakes: Mistakes | undefined,
  source: string,
  item: string,
  at: number,
): Mistakes | undefined {
  const key = mistakeKey(source, item);
  const saved = mistakes?.[key];
  if (!KEY.test(key) || (saved && saved.doneAt === undefined)) return mistakes;
  // Always after the time it was done, or it would still count as done.
  return {
    ...mistakes,
    [key]: { at: Math.max(at, (saved?.doneAt ?? -1) + 1) },
  };
}

// Takes a word that has passed every exercise off the list.
export function markItemReviewed(
  mistakes: Mistakes | undefined,
  scope: string,
  item: string,
  at: number,
): Mistakes | undefined {
  const key = mistakeKey(scope, item);
  const saved = mistakes?.[key];
  if (!saved || saved.doneAt !== undefined) return mistakes;
  return {
    ...mistakes,
    [key]: { at: saved.at, doneAt: Math.max(at, saved.at) },
  };
}

// The same word on two devices: done if it was done after it was last missed on either.
function mergeMistake(a: Mistake, b: Mistake): Mistake {
  const at = Math.max(a.at, b.at);
  const doneAt = Math.max(a.doneAt ?? -1, b.doneAt ?? -1);
  return doneAt >= at ? { at, doneAt } : { at };
}

export const mergeMistakes = (
  current: Mistakes | undefined,
  incoming: Mistakes,
): Mistakes => mergeRecords(current, incoming, mergeMistake);

// One stored entry. The older form kept every miss apart, under the id of its answer, with
// the word, the source, the reason and the whole question inside.
function readMistake(id: string, value: unknown) {
  if (!isRecord(value) || !isTime(value.at)) return undefined;
  const old = value.item !== undefined;
  if (
    old &&
    (typeof value.item !== 'string' || typeof value.source !== 'string')
  )
    return undefined;
  const key = old
    ? mistakeKey(value.source as string, value.item as string)
    : id;
  const doneAt = old ? value.reviewedAt : value.doneAt;
  if (!KEY.test(key) || !(doneAt === undefined || isTime(doneAt)))
    return undefined;
  return { key, old, at: value.at, doneAt };
}

export const isMistakeEntry = (id: string, value: unknown): boolean =>
  readMistake(id, value) !== undefined;

// The older entries of one word as one: it waits while any of them does.
function foldOld(entries: readonly Mistake[]): Mistake {
  const waiting = entries.filter(({ doneAt }) => doneAt === undefined);
  const doneAt = Math.max(...entries.map((entry) => entry.doneAt ?? -1));
  if (waiting.length)
    return {
      at: Math.max(Math.min(...waiting.map(({ at }) => at)), doneAt + 1),
    };
  return { at: Math.min(doneAt, ...entries.map(({ at }) => at)), doneAt };
}

export function normalizeMistakes(raw: unknown): Mistakes {
  if (!isRecord(raw)) return {};
  const current: Mistakes = {};
  const old = new Map<string, Mistake[]>();
  for (const [id, value] of Object.entries(raw)) {
    const entry = readMistake(id, value);
    if (!entry) continue;
    const { key, at, doneAt } = entry;
    if (entry.old)
      old.set(key, [
        ...(old.get(key) ?? []),
        { at, ...(doneAt !== undefined && { doneAt }) },
      ]);
    else
      current[key] =
        doneAt !== undefined && doneAt >= at ? { at, doneAt } : { at };
  }
  return mergeMistakes(
    current,
    Object.fromEntries([...old].map(([key, list]) => [key, foldOld(list)])),
  );
}

// The oldest lists: the words of each class lesson, without times.
export function legacyClassMistakes(raw: unknown): Mistakes {
  if (!isRecord(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw).flatMap(([lesson, words]) =>
      Array.isArray(words)
        ? words
            .map((word) => mistakeKey(classMistakeSource(lesson), String(word)))
            .filter((key) => KEY.test(key))
            .map((key): [string, Mistake] => [key, { at: 0 }])
        : [],
    ),
  );
}

export type MistakeArea = 'class' | 'story' | 'radical' | 'grammar' | 'check';

// How many words (in grammar, exercises) wait in each area, the most first.
export function mistakesByArea(mistakes: Mistakes | undefined) {
  const counts = new Map<MistakeArea, number>();
  for (const { owner, doneAt } of entriesOf(mistakes)) {
    if (doneAt !== undefined) continue;
    const area = owner.split(':')[0] as MistakeArea;
    counts.set(area, (counts.get(area) ?? 0) + 1);
  }
  return [...counts]
    .map(([area, count]) => ({ area, count }))
    .sort((a, b) => b.count - a.count);
}
