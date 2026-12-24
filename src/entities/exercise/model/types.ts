// Lesson exercise ids and question shapes. Pure TypeScript, no React.
export const EXERCISES = [
  'write',
  'wordWrite',
  'pick',
  'meaning',
  'pinyin',
  'words',
  'listen',
  'toChar',
  'listenMeaning',
] as const;
export type ExerciseId = (typeof EXERCISES)[number];

export const isExercise = (x: unknown): x is ExerciseId =>
  typeof x === 'string' && (EXERCISES as readonly string[]).includes(x);

// The exercises of a radical, in card order.
export const RADICAL_EXERCISES = [
  'write',
  'meaning',
  'toChar',
  'listen',
  'listenMeaning',
] as const satisfies readonly ExerciseId[];

// A radical's exercises run as a quiz; writing runs in the copybook instead.
export type RadicalQuizKind = Exclude<
  (typeof RADICAL_EXERCISES)[number],
  'write'
>;
export const isRadicalQuizKind = (x: unknown): x is RadicalQuizKind =>
  x !== 'write' &&
  typeof x === 'string' &&
  (RADICAL_EXERCISES as readonly string[]).includes(x);

// Exercises run as a quiz; writing runs in the copybook instead.
export type QuizId = Exclude<ExerciseId, 'write'>;

// The exercises a set of characters offers. Without words there is no word quiz; without
// multi-character words there is nothing to write as a word or to pick from tiles.
// Listening and meaning → character are the Radicals section's for now; lessons do not
// offer them.
export const availableExercises = ({
  hasWords,
  hasMultiWords,
}: {
  hasWords: boolean;
  hasMultiWords: boolean;
}): ExerciseId[] =>
  EXERCISES.filter(
    (ex) =>
      ex !== 'listen' &&
      ex !== 'toChar' &&
      ex !== 'listenMeaning' &&
      (ex !== 'words' || hasWords) &&
      ((ex !== 'wordWrite' && ex !== 'pick') || hasMultiWords),
  );

export type Rng = () => number;

// What the speaker button pronounces. `afterAnswer`: only once answered, when hearing it
// would give the answer away (the reading in the pinyin quiz, the word to build).
export type Audio = { text: string; afterAnswer?: boolean };

type Explained = {
  // Why the answer is right, shown once it is given.
  explanation?: string;
  // What a mistake is kept under, when that is not `item` (byEar.ts).
  mistake?: string;
};

// One multiple-choice question: `prompt` is shown big (a character or word), `hint` under it.
// Options are shown as text; for 'build' questions they are characters to tap in order.
// Modes: 'show' shows the prompt (default); 'listen' hides it when audio is available;
// 'listenOnly' requires playback before choosing and hides the prompt until answered.
// optionAudio supplies the speech text for each option at the same index.
export type ChoiceQuestion = Explained & {
  kind: 'choice';
  mode?: 'show' | 'listen' | 'listenOnly' | 'toWord';
  optionLang?: 'zh' | 'pinyin';
  label?: string; // what to do, when the mode's own label does not fit
  prompt: string;
  hint?: string;
  options: string[];
  optionAudio?: string[];
  answer: number; // index into options
  // Shown after answering: the full entry, so a wrong answer still teaches.
  reveal: string;
  audio?: Audio;
  // The character or word the question checks (spaced repetition keys on it), or the id of
  // a grammar exercise.
  item?: string;
};

// Tile questions, all shown with the "Build the word" layout:
//  build   — meaning + pinyin given, tap the word's characters in order;
//  listen  — only the sound is given, tap the characters (dictation);
//  reading — the word is given, tap its syllables in order (tone practice);
//  gap     — pick the word's characters from 5–7 tiles, all slots empty;
//  sentence — a short line of a lesson dialogue from its translation.
//  order   — the words of a sentence, each on a tile of its own, from its translation.
type BuildMode = 'build' | 'listen' | 'reading' | 'gap' | 'sentence' | 'order';

export type BuildQuestion = Explained & {
  kind: 'build';
  mode: BuildMode;
  prompt: string; // the meaning, or the word itself for 'reading'
  hint?: string;
  cells: string[]; // the full answer, one cell per character or syllable
  blanks: number[]; // indexes of the cells to fill, in order; the rest are shown
  tiles: string[]; // the missing cells plus distractors, shuffled
  tileLang: 'zh' | 'pinyin';
  // Other right answers, written together: a word order that says the same.
  also?: string[];
  reveal: string;
  audio?: Audio;
  item?: string;
};

// Write a whole word by hand, several passes with a fading outline.
export type WriteQuestion = {
  kind: 'write';
  // The shorter series of a class copybook: a word of one or of several characters,
  // four times.
  // The full series of eight repetitions without it.
  mode?: 'class-character' | 'class-word';
  prompt: string; // the meaning
  hint: string; // pinyin
  answer: string; // the word
  reveal: string;
  audio: Audio;
  item?: string;
};

// Type the answer in Chinese (textAnswer.ts checks it).
export type TextQuestion = Explained & {
  kind: 'text';
  label: string; // what to do: "Translate into Chinese"
  prompt: string; // the English sentence, or what to change in `source`
  source?: string; // the Chinese sentence to work on
  listen?: true; // dictation: the prompt is Chinese and only heard until answered
  answer: string; // the model answer
  accept: string[]; // patterns of every other right answer
  // Digits are not read as Chinese numerals: writing the numeral is the point.
  exact?: true;
  clue?: string; // shown on request
  reveal: string;
  audio?: Audio;
  item?: string;
};

export type Question =
  | ChoiceQuestion
  | BuildQuestion
  | WriteQuestion
  | TextQuestion;

export const OPTIONS = 4;
