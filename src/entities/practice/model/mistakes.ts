import type { Sessions } from './sessionStore.ts';
import { isRecord } from '@/shared/lib/index.ts';
import { isQuestion } from '@/entities/practice/model/questionValidation.ts';
import type { Question } from '@/entities/practice/model/types.ts';

const mistakeFormats = [
  'meaning',
  'pinyin',
  'listening',
  'word',
  'writing',
  'sentence',
] as const;
export type MistakeFormat = (typeof mistakeFormats)[number];
export const mistakeModes = [
  'mixed',
  ...mistakeFormats.filter((format) => format !== 'pinyin'),
] as const;
export type MistakeMode = (typeof mistakeModes)[number];

export const isMistakeMode = (mode: unknown): mode is MistakeMode =>
  mistakeModes.some((format) => format === mode);

export type Mistake = {
  source: string;
  item: string;
  reason: 'wrong' | 'skipped' | 'legacy';
  format: MistakeFormat;
  question?: Question;
  at: number;
  reviewedAt?: number;
  reviewOf?: string;
};

export type Mistakes = Record<string, Mistake>;

// A mistake's source names where it was made: 'class:<lesson>[:…]', 'story:<story>[:…]' or
// 'radical:<radical>[:…]'. A scope is such a prefix, e.g. 'class:3' or 'radical:yan'.
export const classMistakeSource = (lesson: number | string) =>
  `class:${lesson}`;
export const isClassSource = (source: string) =>
  source.startsWith(classMistakeSource(''));
export const storyMistakeSource = (story: string) => `story:${story}`;
// The same as entities/radical's radicalKey: radical quiz rounds are kept under it.
export const radicalMistakeSource = (radical: string) => `radical:${radical}`;
export const inScope = (source: string, scope: string) =>
  source === scope || source.startsWith(`${scope}:`);
export const fromClass = (source: string, lesson: number | string) =>
  inScope(source, classMistakeSource(lesson));

export function questionFormat(q: Question): MistakeFormat {
  if (q.kind === 'write') return 'writing';
  if (q.mode === 'listen' || q.mode === 'listenOnly') return 'listening';
  if (q.kind === 'choice')
    return q.optionLang === 'pinyin' ||
      (q.audio?.afterAnswer && q.mode !== 'toWord' && q.optionLang !== 'zh')
      ? 'pinyin'
      : 'meaning';
  if (q.mode === 'sentence') return 'sentence';
  return q.mode === 'reading' ? 'pinyin' : 'word';
}

const isTarget = (item: unknown): item is string =>
  typeof item === 'string' &&
  /^[\p{Script=Han}]+(?:、[\p{Script=Han}]+)*$/u.test(item);

// The mistakes still to review, of one scope ('class:3', 'story:my-new-friend') or all.
export function pendingMistakes(mistakes?: Mistakes, scope?: string) {
  return Object.entries(mistakes ?? {}).filter(
    ([, entry]) =>
      entry.reviewedAt === undefined &&
      (scope === undefined || inScope(entry.source, scope)),
  );
}

// The radical a source belongs to: 'radical:yan' out of 'radical:yan:meaning'.
const radicalScope = (source: string) =>
  new RegExp(`^${radicalMistakeSource('')}[^:]+`).exec(source)?.[0];

// The items still to review in a scope, each once, the longest waiting first.
export function pendingItems(mistakes: Mistakes | undefined, scope: string) {
  const first = new Map<string, number>();
  for (const [, { item, at }] of pendingMistakes(mistakes, scope))
    first.set(item, Math.min(first.get(item) ?? at, at));
  return [...first].sort((a, b) => a[1] - b[1]).map(([item]) => item);
}

// The entries of a lesson waiting in its mistakes, the longest waiting first. Items no
// longer among the entries (the lesson's data changed) are left out, so every count and
// list of the lesson agrees.
export function pendingEntries<T extends { c: string }>(
  mistakes: Mistakes | undefined,
  scope: string,
  entries: readonly T[],
): T[] {
  const byItem = new Map(entries.map((e) => [e.c, e]));
  return pendingItems(mistakes, scope).flatMap(
    (item) => byItem.get(item) ?? [],
  );
}

// Closes every pending entry of one item in a scope.
export function markItemReviewed(
  mistakes: Mistakes | undefined,
  scope: string,
  item: string,
  at: number,
): Mistakes | undefined {
  const open = pendingMistakes(mistakes, scope).filter(
    ([, entry]) => entry.item === item,
  );
  if (!open.length) return mistakes;
  return {
    ...mistakes,
    ...Object.fromEntries(
      open.map(([id, entry]) => [id, { ...entry, reviewedAt: at }]),
    ),
  };
}

export function recordMistake(
  mistakes: Mistakes | undefined,
  q: Question,
  id: string,
  source: string | undefined,
  outcome: 'right' | 'wrong' | 'skipped',
  at: number,
): Mistakes | undefined {
  const { reviewId, ...question } = q;
  if (reviewId) {
    const previous = mistakes?.[reviewId];
    return outcome === 'right' && previous && previous.reviewedAt === undefined
      ? { ...mistakes, [reviewId]: { ...previous, reviewedAt: at } }
      : mistakes;
  }
  if (source === undefined || outcome === 'right' || mistakes?.[id])
    return mistakes;
  const item =
    q.item ??
    (q.kind === 'build' && q.mode === 'sentence'
      ? q.cells.join('')
      : undefined);
  if (!isTarget(item)) return mistakes;
  // A radical's character waits in its pile once: a new miss of it adds nothing.
  const radical = radicalScope(source);
  if (
    radical &&
    pendingMistakes(mistakes, radical).some(([, entry]) => entry.item === item)
  )
    return mistakes;
  return {
    ...mistakes,
    [id]: {
      source,
      item,
      reason: outcome,
      format: questionFormat(q),
      question,
      at,
    },
  };
}

const validTime = (time: unknown): time is number =>
  typeof time === 'number' && Number.isFinite(time) && time >= 0;

export function isMistakeEntry(id: string, value: unknown): value is Mistake {
  if (
    !isRecord(value) ||
    !isTarget(value.item) ||
    !validTime(value.at) ||
    typeof value.source !== 'string' ||
    value.source.length > 64 ||
    !(value.reviewedAt === undefined || validTime(value.reviewedAt)) ||
    (value.reviewOf !== undefined && typeof value.reviewOf !== 'string')
  )
    return false;
  if (value.reason === 'legacy')
    return (
      id === legacyId(value.source, value.item) &&
      value.format === 'meaning' &&
      value.question === undefined
    );
  return (
    /^[\w-]+:\d+$/.test(id) &&
    (value.reason === 'wrong' || value.reason === 'skipped') &&
    isQuestion(value.question) &&
    value.format === questionFormat(value.question)
  );
}

export const normalizeMistakes = (raw: unknown): Mistakes =>
  isRecord(raw)
    ? Object.fromEntries(
        Object.entries(raw).filter(
          (entry): entry is [string, Mistake] =>
            isMistakeEntry(entry[0], entry[1]) &&
            (entry[1].source.startsWith(classMistakeSource('')) ||
              entry[1].source.startsWith(storyMistakeSource('')) ||
              entry[1].source.startsWith(radicalMistakeSource(''))),
        ),
      )
    : {};

const legacyId = (source: string, item: string) => `legacy:${source}:${item}`;

// The old lists kept a word once per lesson and had no format or attempt history.
export function legacyClassMistakes(raw: unknown): Mistakes {
  if (!isRecord(raw)) return {};
  const entries: [string, Mistake][] = [];
  for (const [lesson, words] of Object.entries(raw)) {
    if (!/^\d+$/.test(lesson) || !Array.isArray(words)) continue;
    const source = classMistakeSource(lesson);
    for (const word of words.filter(isTarget)) {
      entries.push([
        legacyId(source, word),
        {
          source,
          item: word,
          reason: 'legacy',
          format: 'meaning',
          at: 0,
        },
      ]);
    }
  }
  return Object.fromEntries(entries);
}

export function mergeMistakes(
  current: Mistakes | undefined,
  incoming: Mistakes,
): Mistakes {
  const merged = { ...current };
  for (const [id, entry] of Object.entries(incoming)) {
    const saved = merged[id];
    if (!saved) merged[id] = entry;
    else if (entry.reviewedAt !== undefined)
      merged[id] = {
        ...saved,
        reviewedAt: Math.max(saved.reviewedAt ?? 0, entry.reviewedAt),
      };
  }
  return merged;
}

// Class reviews keep their old session keys ('mistakes:3:mixed'); stories add theirs.
export const sessionKey = (mode: MistakeMode, session: string) =>
  `mistakes:${session}:${mode}`;

type SavedRound = Sessions['quiz'][string];

// Whether a saved review round still has something to review: a question left to answer
// whose mistake is still pending. The others were closed meanwhile in another mode or tab.
export function isLiveRound(
  saved: SavedRound,
  mistakes: Mistakes | undefined,
): boolean {
  const left = saved.questions.slice(saved.answers.length);
  return (
    !left.length ||
    left.some(
      ({ reviewId }) =>
        reviewId === undefined ||
        (mistakes?.[reviewId] !== undefined &&
          mistakes[reviewId].reviewedAt === undefined),
    )
  );
}
