// The exercises of a chapter as they are written in data/, and the short forms they are
// written with. A line of a story is always named by its number (from 1) in the story of its
// step (storyPartOf); its text, pinyin, translation and recording stay with the story.

// Chinese with its reading and meaning.
export type Phrase = { zh: string; py: string; en: string };

type Task = {
  id: string; // '<step>/<name>', unique in the chapter; kept in saved progress
  hint?: string;
};

// A word of the class vocabulary, asked like in the rounds of My Classes.
export type WordTask = Task & {
  type: 'word';
  word: string;
  ask: 'zh' | 'en' | 'sound'; // what the question gives
};

export type ChoiceTask = Task & {
  type: 'choice';
  label: string; // what to do
  prompt: string;
  chinese?: true; // the prompt is Chinese
  // The right one first; they are shuffled when shown. Numbers are lines of the story.
  options: readonly string[] | readonly number[];
  chineseOptions?: true;
  shows?: Phrase | number; // revealed with the answer: a phrase, or a line of the story
  why?: string;
};

export type BuildTask = Task & {
  type: 'build';
  answer: Phrase & { tiles: readonly string[] };
  also: readonly string[]; // other right orders, without punctuation
  extra: readonly string[]; // tiles that are not needed
  why?: string;
};

// What an answer in the learner's own words should have: any of `words` will do, unless it
// is negated ('不忙' is not '忙').
export type Need = {
  label: string;
  words: readonly string[];
  mentions: readonly string[]; // enough by themselves, also in '没有菜'
  opposites: readonly string[]; // say the reverse of what is needed
};

// The learner says the line, compares it with the model and judges the answer.
export type SayTask = Task & {
  type: 'say';
  scene: string;
  before?: readonly number[]; // lines of the story shown before the answer
  cue?: Phrase; // what the other person says, when it is not in the story
  original?: readonly number[]; // the line the character says
  tiles: readonly string[];
  models: readonly Phrase[];
  needs: readonly Need[];
};

export type PathTask = WordTask | ChoiceTask | BuildTask | SayTask;

// By the id of the step.
export type ChapterTasks = Readonly<Record<string, readonly PathTask[]>>;

type More = { hint?: string; why?: string };

export const punctuation = /[，。！？、：；“”‘’…\s]/gu;

// A round over words: '恐怕' is given in Chinese, 'en:抱歉' in English, 'sound:时间' by ear.
export const words = (...list: readonly string[]): WordTask[] =>
  list.map((entry) => {
    const [ask, word] = entry.includes(':') ? entry.split(':') : ['zh', entry];
    return {
      type: 'word',
      id: `vocabulary/${word}`,
      word: word!,
      ask: ask as WordTask['ask'],
    };
  });

// Chinese → English.
export const meaning = (
  id: string,
  [zh, py]: readonly [zh: string, py: string],
  options: readonly string[],
  more: More = {},
): ChoiceTask => ({
  type: 'choice',
  id,
  label: 'What does it mean?',
  prompt: zh,
  chinese: true,
  options,
  shows: { zh, py, en: options[0]! },
  ...more,
});

// English → Chinese. The pinyin is of the right answer.
export const express = (
  id: string,
  en: string,
  options: readonly string[],
  py: string,
  more: More = {},
): ChoiceTask => ({
  type: 'choice',
  id,
  label: 'How do you say it?',
  prompt: en,
  options,
  chineseOptions: true,
  shows: { zh: options[0]!, py, en },
  ...more,
});

// The sentence is written as tiles: '明天|您|有|时间|吗？'.
export const build = (
  id: string,
  en: string,
  tiles: string,
  py: string,
  {
    also = [],
    extra = [],
    ...more
  }: More & { also?: readonly string[]; extra?: readonly string[] } = {},
): BuildTask => ({
  type: 'build',
  id,
  answer: {
    zh: tiles.replaceAll('|', ''),
    py,
    en,
    tiles: tiles.split('|').map((tile) => tile.replaceAll(punctuation, '')),
  },
  also,
  extra,
  ...more,
});

// A phrase of the lesson and the line of the story that does the same job.
export const sameAs = (
  id: string,
  phrase: string,
  lines: readonly number[],
  why: string,
  hint?: string,
): ChoiceTask => ({
  type: 'choice',
  id,
  label: 'Which line of the story does the same job?',
  prompt: phrase,
  chinese: true,
  options: lines,
  chineseOptions: true,
  shows: lines[0]!,
  why,
  ...(hint && { hint }),
});

// A question about the story, with the line that answers it.
export const about = (
  id: string,
  prompt: string,
  options: readonly string[],
  line: number,
  more: More = {},
): ChoiceTask => ({
  type: 'choice',
  id,
  label: 'Think of the story',
  prompt,
  options,
  shows: line,
  ...more,
});

// A situation and the reply that fits it.
export const reply = (
  id: string,
  prompt: string,
  options: readonly string[],
  shows: Phrase | number,
  more: More = {},
): ChoiceTask => ({
  type: 'choice',
  id,
  label: 'Choose the Chinese that fits',
  prompt,
  options,
  chineseOptions: true,
  shows,
  ...more,
});

// How the language works, answered in English.
export const notice = (
  id: string,
  prompt: string,
  options: readonly string[],
  why: string,
  shows?: Phrase | number,
): ChoiceTask => ({
  type: 'choice',
  id,
  label: 'Look closer',
  prompt,
  options,
  why,
  ...(shows !== undefined && { shows }),
});

// A need is written as its label and words; '~菜' is a mention and '!有空' an opposite.
export const need = (label: string, ...entries: readonly string[]): Need => {
  const marked = (mark: string) =>
    entries
      .filter((entry) => entry.startsWith(mark))
      .map((entry) => entry.slice(mark.length));
  return {
    label,
    words: entries.filter((entry) => !/^[~!]/.test(entry)),
    mentions: marked('~'),
    opposites: marked('!'),
  };
};

export const say = (
  id: string,
  task: Omit<SayTask, 'type' | 'id' | 'needs' | 'tiles' | 'models'> & {
    tiles: string; // '五点|我|没空'
    models: readonly (readonly [zh: string, py: string, en: string])[];
    needs?: readonly (readonly [label: string, ...words: string[]])[];
  },
): SayTask => ({
  type: 'say',
  id,
  ...task,
  tiles: task.tiles.split('|'),
  models: task.models.map(([zh, py, en]) => ({ zh, py, en })),
  needs: (task.needs ?? []).map((entry) => need(...entry)),
});
