// The shape of a grammar unit: its reference, words, phrases, exercises and text to write.
// Chinese is written as words with spaces between them ("我 明天 晚上 学习 汉语"): the readings
// come from one list (readings.ts), and the parts of a sentence are coloured by word.
export type UnitId = `unit-${number}`;

// Subject, time, frequency, place, verb, object: a word's part in its sentence, as a mark after
// it ("我/s"). 都 stands where the frequency does and has its mark.
export type Role = 's' | 't' | 'f' | 'p' | 'v' | 'o';

export type Example = { zh: string; en: string };

export type Mistake = {
  wrong: string;
  right: string;
  why: string;
};

export type Rule = {
  id: string;
  title: string;
  // One paragraph each. Chinese inside the English is found by its script.
  text: readonly string[];
  // The word order, as the parts of the sentence with a name for each.
  pattern?: readonly { role: Role; name: string }[];
  examples: readonly Example[];
  mistakes: readonly Mistake[];
  note?: string;
  related: readonly string[];
};

// A part of the day on the 24-hour line of the reference. One that goes past midnight has
// two spans.
export type DayPart = {
  w: string;
  spans: readonly (readonly [from: number, to: number])[];
  hint: string;
};

// A word of the unit. `core` words are used in its exercises; the others only need to be
// recognized.
export type UnitWord = {
  w: string;
  en: string;
  core: boolean;
  examples: readonly Example[];
};

// A lexical chunk, learned and reused as a whole.
export type Phrase = {
  id: string; // "phrases-<n>": a missed one is kept under it, like an exercise
  zh: string;
  en: string;
  accept: string; // a pattern of the other ways to say it (say.ts)
  examples: readonly Example[];
};

type ExerciseBase = {
  id: string; // "<session>-<n>", never reused: mistakes are kept under it
  rule?: string; // none: it is about words
  explanation: string;
};

export type ChoiceExercise = ExerciseBase & {
  type: 'choice';
  prompt: string;
  hint?: string;
  // The prompt is only heard; it is Chinese then.
  listen?: true;
  // The right sentence, when the prompt is one with a mistake: that is what is heard.
  say?: string;
  right: string;
  wrong: readonly string[];
};

export type OrderExercise = ExerciseBase & {
  type: 'order';
  en: string;
  zh: string;
  also: readonly string[];
};

export type TextExercise = ExerciseBase & {
  type: 'text';
  prompt: string;
  source?: string;
  zh: string;
  accept: readonly string[];
  exact?: true;
  clue?: string;
};

export type Exercise = ChoiceExercise | OrderExercise | TextExercise;

// The rounds of a unit, in the order they are done.
export const SESSIONS = [
  'words',
  'phrases',
  'partners',
  'clock',
  'spot',
  'swap',
  'order',
  'grow',
  'change',
  'translate',
  'micro',
  'mixed',
  'boss',
] as const;
export type SessionId = (typeof SESSIONS)[number];
export const isSessionId = (x: unknown): x is SessionId =>
  SESSIONS.some((id) => id === x);

// The rounds on the words of a unit are always open; the drills need them first.
export const OPEN_SESSIONS: readonly SessionId[] = [
  'words',
  'phrases',
  'partners',
  'clock',
];

// Rounds made of exercises; 'words' and 'phrases' come from the unit's lists.
export type DrillId = Exclude<SessionId, 'words' | 'phrases'>;

export type WritingTask = {
  title: string;
  task: string;
  requirements: readonly string[];
  starters: readonly string[];
  minSentences: number;
};

export type GrammarUnit = {
  id: UnitId;
  rules: readonly Rule[];
  dayParts?: readonly DayPart[];
  words: readonly UnitWord[];
  phrases: readonly Phrase[];
  // Words close enough in meaning that a sentence may take either: never offered together.
  near: readonly (readonly string[])[];
  // Each session in parts of a few minutes; one the unit has no use for is empty.
  drills: Readonly<Record<DrillId, readonly (readonly Exercise[])[]>>;
  writing: WritingTask;
};
