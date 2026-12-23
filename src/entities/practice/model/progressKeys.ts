// The keys of the maps in stored progress, and the patterns that check them on load.
import {
  CLASS_MISTAKES,
  CLASS_PRONUNCIATION,
  CLASS_WRITING,
  translationDirections,
} from '@/shared/config/index.ts';
import { isRecord } from '@/shared/lib/index.ts';

// Storage key of a lesson: level id and lesson id, "1:3".
export const lessonKey = (level: string, lesson: number) =>
  `${level}:${lesson}`;
// Lessons of the Lessons tab, kept apart from the themed topics with the same number.
export const courseLessonKey = (level: string, lesson: number, part: number) =>
  `${level}:c${lesson}p${part}`;
// Radicals keep theirs as "radical:yan".
export const LESSON_KEY = /^([0-9-]+:(\d+|c\d+(p\d+)?)|radical:[a-z]+)$/;

// Journey steps with a stored result: a lesson's dialogues, a part's practice round and the
// lesson's checkpoint, "1:c3:story", "1:c3p2:practice", "1:c3:checkpoint".
type JourneyStep = 'story' | 'practice' | 'checkpoint';
export const journeyKey = (
  level: string,
  lesson: number,
  step: JourneyStep,
  part?: number,
) => `${level}:c${lesson}${part ? `p${part}` : ''}:${step}`;
export const JOURNEY_KEY = /^[0-9-]+:c\d+(p\d+)?:(story|practice|checkpoint)$/;

// Spaced repetition keys: one character or a word of up to 8.
export const SRS_KEY = /^\p{Script=Han}{1,8}$/u;
export const isSrsKey = (item: string) => SRS_KEY.test(item);

export const SINGLE_CHAR = /^.$/u;
export const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;

// Word practice rounds belong to a class lesson or to a story; each keeps its best scores
// in its own map (classPractice / storyPractice), keyed by practiceKey.
export type PracticeKind = 'class' | 'story';

export const practiceKey = (
  owner: number | string,
  direction: string,
  part: number,
) => `${owner}:${direction}:${part}`;

// Rounds over words: the translation directions and pronunciation, in stories and classes.
const WORD_ROUNDS = [...translationDirections, CLASS_PRONUNCIATION].join('|');
// "<class>:<round>:<part>", or "boss-<class>:…"; a class also keeps its copybook's stars as a round.
export const CLASS_PRACTICE_KEY = new RegExp(
  `^(?:boss-)?\\d+:(${WORD_ROUNDS}|${CLASS_WRITING}):\\d+$`,
);
// The finished tries are also kept for the queues of mistakes, which have no best score.
export const CLASS_STATS_KEY = new RegExp(
  `${CLASS_PRACTICE_KEY.source}|^(?:boss-)?\\d+:${CLASS_MISTAKES}:1$`,
);
export const mistakesKey = (owner: number | string) =>
  practiceKey(owner, CLASS_MISTAKES, 1);
export const isMistakesKey = (key: string) =>
  key.split(':')[1] === CLASS_MISTAKES;
// "<story>:<round>:<part>".
export const STORY_PRACTICE_KEY = new RegExp(
  `^[a-z\\d-]+:(${WORD_ROUNDS}):\\d+$`,
);

// The valid entries of a stored map: keys that pass `keyOk`, values that normalize.
// Undefined when raw is not an object or nothing in it is valid.
// fromEntries defines own properties, so no key can touch the prototype.
export function normalizeMap<T>(
  raw: unknown,
  keyOk: (key: string) => boolean,
  normalizeValue: (value: unknown) => T | undefined,
): Record<string, T> | undefined {
  if (!isRecord(raw)) return undefined;
  const entries: [string, T][] = [];
  for (const [k, v] of Object.entries(raw)) {
    if (!keyOk(k)) continue;
    const value = normalizeValue(v);
    if (value !== undefined) entries.push([k, value]);
  }
  return entries.length ? Object.fromEntries(entries) : undefined;
}

export const keyMatches = (re: RegExp) => (key: string) => re.test(key);
