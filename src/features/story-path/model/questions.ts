// The exercises of Story Path as questions for the app's quiz (widgets/quiz). Lines of a
// story are taken from the story itself, words from the vocabulary of the class.
import {
  classLessons,
  classTranslationQuestions,
  classTranslationWords,
} from '@/entities/class-lesson/index.ts';
import { formatReveal, type Question } from '@/entities/exercise/index.ts';
import type { ReadingLine } from '@/entities/story/index.ts';
import type {
  BuildTask,
  ChoiceTask,
  PathTask,
  Phrase,
  SayTask,
  WordTask,
} from '@/entities/story-path/index.ts';
import { shuffle } from '@/shared/lib/index.ts';

type Rng = () => number;

export type QuestionTask = WordTask | ChoiceTask | BuildTask;

export const isSay = (task: PathTask): task is SayTask => task.type === 'say';
export const isQuestionTask = (task: PathTask): task is QuestionTask =>
  task.type !== 'say';

// The line of a story as a phrase; lines are counted from 1.
export const linePhrase = (
  lines: readonly ReadingLine[],
  line: number,
): Phrase => {
  const { zh = '', pinyin = '', en = '' } = lines[line - 1] ?? {};
  return { zh, py: pinyin, en };
};

const revealOf = ({ zh, py, en }: Phrase) => formatReveal(zh, py, en);

const DIRECTION = { zh: 'zh-en', en: 'en-zh', sound: 'listen-zh' } as const;

function wordQuestion(
  task: WordTask,
  lesson: number,
  canHear: boolean,
  rng: Rng,
): Question[] {
  const pool = classTranslationWords(
    classLessons.find(({ id }) => id === lesson) ?? classLessons[0]!,
  );
  const word = pool.find(({ w }) => w === task.word);
  // Without a voice there is nothing to listen to: the word is read.
  const ask = task.ask === 'sound' && !canHear ? 'zh' : task.ask;
  return word
    ? classTranslationQuestions([word], DIRECTION[ask], pool, rng)
    : [];
}

function choiceQuestion(
  task: ChoiceTask,
  lines: readonly ReadingLine[],
  rng: Rng,
): Question {
  const options = task.options.map((option) =>
    typeof option === 'number' ? linePhrase(lines, option).zh : option,
  );
  const right = options[0]!;
  const shown = shuffle(options, rng);
  const { shows } = task;
  return {
    kind: 'choice',
    mode: task.chinese ? 'show' : 'toWord',
    label: task.label,
    prompt: task.prompt,
    ...(task.chineseOptions && { optionLang: 'zh' as const }),
    options: shown,
    answer: shown.indexOf(right),
    reveal:
      shows === undefined
        ? right
        : revealOf(
            typeof shows === 'number' ? linePhrase(lines, shows) : shows,
          ),
    ...(task.chinese && { audio: { text: task.prompt } }),
    ...(task.why && { explanation: task.why }),
  };
}

function buildQuestion(task: BuildTask, rng: Rng): Question {
  const { tiles, ...answer } = task.answer;
  // Tiles that come out in the right order would give the answer away.
  let shown = shuffle([...tiles, ...task.extra], rng);
  if (shown.join('').startsWith(tiles.join(''))) shown = shown.reverse();
  return {
    kind: 'build',
    mode: 'order',
    prompt: answer.en,
    cells: [...tiles],
    blanks: tiles.map((_, index) => index),
    tiles: shown,
    tileLang: 'zh',
    also: [...task.also],
    reveal: revealOf(answer),
    audio: { text: answer.zh, afterAnswer: true },
    ...(task.why && { explanation: task.why }),
  };
}

// Every question names its task as `mistake`: that is how an answer finds its way back.
export const pathQuestions = (
  tasks: readonly { task: QuestionTask; lines: readonly ReadingLine[] }[],
  lesson: number,
  canHear: boolean,
  rng: Rng = Math.random,
): Question[] =>
  tasks.flatMap(({ task, lines }) =>
    (task.type === 'word'
      ? wordQuestion(task, lesson, canHear, rng)
      : [
          task.type === 'build'
            ? buildQuestion(task, rng)
            : choiceQuestion(task, lines, rng),
        ]
    ).map((question) => ({ ...question, mistake: task.id })),
  );

// A word to be heard, not answered yet when the voice turned out to be missing.
export const isHeard = (question: Question) =>
  question.kind === 'choice' && question.mode === 'listen';

// The same words to read: every question to listen to from `at` on is asked in Chinese.
export const readInstead = (
  questions: readonly Question[],
  at: number,
  known: readonly QuestionTask[],
  lesson: number,
): Question[] =>
  questions.map((question, index) => {
    const task =
      index >= at && isHeard(question)
        ? known.find(({ id }) => id === taskOf(question))
        : undefined;
    return (
      (task && pathQuestions([{ task, lines: [] }], lesson, false)[0]) ??
      question
    );
  });

export const taskOf = (question: Question): string =>
  ('mistake' in question && question.mistake) || '';

// What the Hint button says: the hint of the task, or what can be told without the answer.
export function hintOf(task: QuestionTask, lesson: number): string | undefined {
  if (task.hint) return task.hint;
  if (task.type === 'build')
    return `The sentence starts with “${task.answer.tiles[0]}”.`;
  if (task.type === 'word') {
    const word = classTranslationWords(
      classLessons.find(({ id }) => id === lesson) ?? classLessons[0]!,
    ).find(({ w }) => w === task.word);
    return word && `Pinyin: ${word.py}`;
  }
  return task.chineseOptions && typeof task.shows === 'object'
    ? `Pinyin: ${task.shows.py}`
    : undefined;
}
