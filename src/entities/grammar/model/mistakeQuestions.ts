// Working through the mistakes of a unit: harder than the round an item was missed in. What can
// be typed is typed, without options, tiles or a hint, and an item is asked in several ways.
import {
  isByEar,
  withoutEar,
  type Question,
  type Rng,
  type TextQuestion,
} from '@/entities/exercise/@x/grammar.ts';
import {
  linePinyin,
  lineSentence,
  lineText,
} from '@/entities/grammar/model/line.ts';
import {
  exerciseQuestion,
  GAP,
  heardWord,
  isChinese,
  missingWord,
  phraseDictation,
  phraseText,
  reveal,
  wordQuestion,
} from '@/entities/grammar/model/questions.ts';
import type {
  ChoiceExercise,
  Example,
  Exercise,
  GrammarUnit,
  Phrase,
  UnitWord,
} from '@/entities/grammar/model/types.ts';
import { unitExercises } from '@/entities/grammar/model/units.ts';
import { t } from '@/shared/i18n/index.ts';
import { shuffle } from '@/shared/lib/index.ts';

// again — the item itself; use — in a sentence, or its rule in another exercise; hear — a
// sentence with it, only heard.
export const MISTAKE_STEPS = ['again', 'use', 'hear'] as const;
export type MistakeStep = (typeof MISTAKE_STEPS)[number];

type Ask = (step: MistakeStep, rng: Rng) => Question | undefined;

// 他 and 她 sound the same.
const asHeard = (text: string) => text.replace(/[他她]/gu, '(他|她)');

const dictation = (text: string, note: string): TextQuestion => ({
  kind: 'text',
  label: t.grammar.ask.dictation,
  prompt: text,
  listen: true,
  answer: text,
  accept: [asHeard(text.replace(/。$/u, ''))],
  reveal: `${text} · ${note}`,
  audio: { text },
});

const typed = (
  prompt: string,
  answer: string,
  accept: readonly string[] = [],
): TextQuestion => ({
  kind: 'text',
  label: t.grammar.ask.type,
  prompt,
  answer,
  accept: [...accept],
  // A time shown in digits is not an answer to itself.
  ...(/\d/.test(prompt) && { exact: true }),
  reveal: `${answer} · ${prompt}`,
  audio: { text: answer, afterAnswer: true },
});

const pick = <T>(all: readonly T[], rng: Rng) => shuffle([...all], rng)[0];

// A sentence without the word or phrase, to be written in.
const gap = ({ zh, en }: Example, text: string, accept: readonly string[]) => ({
  ...typed(en, text, accept),
  label: t.grammar.ask.writeMissing,
  source: lineSentence(zh).replace(text, GAP),
  reveal: reveal(zh, en),
  audio: { text: lineText(zh), afterAnswer: true },
});

const heardSentence = (examples: readonly Example[], rng: Rng) => {
  const { zh, en } = pick(examples, rng)!;
  return dictation(lineSentence(zh), `${linePinyin(zh)} — ${en}`);
};

// A word only to recognize is never asked to be written.
const askWord =
  (unit: GrammarUnit, word: UnitWord, heard: boolean): Ask =>
  (step, rng) => {
    const { w, en, core, examples } = word;
    if (!core)
      return step === 'hear'
        ? heardWord(unit, word, rng)
        : step === 'use'
          ? missingWord(unit, word, rng)
          : heard
            ? undefined
            : wordQuestion(unit, word, rng);
    if (step === 'hear') return heardSentence(examples, rng);
    if (step === 'use')
      return heard ? undefined : gap(pick(examples, rng)!, w, []);
    return heard
      ? dictation(w, `${linePinyin(w)} — ${en}`)
      : { ...typed(en, w), reveal: reveal(w, en) };
  };

const askPhrase =
  (phrase: Phrase, heard: boolean): Ask =>
  (step, rng) => {
    const { zh, accept, examples } = phrase;
    if (step === 'hear') return heardSentence(examples, rng);
    if (step === 'use')
      return heard
        ? undefined
        : gap(pick(examples, rng)!, lineText(zh), [accept]);
    return (heard ? phraseDictation : phraseText)(phrase);
  };

// A choice as something to write; undefined for one that makes sense only with its options.
function writtenChoice(
  unit: GrammarUnit,
  { prompt, hint, listen, say, right }: ChoiceExercise,
): TextQuestion | undefined {
  if (say)
    return {
      ...typed(t.grammar.ask.correct, say),
      label: t.grammar.ask.change,
      source: prompt,
      reveal: `${say} · ${right}`,
    };
  if (prompt.includes('?')) return undefined;
  if (prompt.includes(GAP)) {
    const whole = prompt.replace(GAP, right);
    const phrase = unit.phrases.find(({ zh }) => lineText(zh) === whole);
    return hint ? typed(hint, whole, phrase && [phrase.accept]) : undefined;
  }
  if (isChinese(prompt))
    return listen ? dictation(prompt, right) : typed(right, prompt);
  const recognized = unit.words.some(({ w, core }) => w === right && !core);
  return isChinese(right) && !recognized ? typed(prompt, right) : undefined;
}

function written(unit: GrammarUnit, exercise: Exercise, rng: Rng): Question {
  const { explanation } = exercise;
  const text =
    exercise.type === 'order'
      ? {
          ...typed(exercise.en, lineSentence(exercise.zh), exercise.also),
          reveal: reveal(exercise.zh, exercise.en),
        }
      : exercise.type === 'choice'
        ? writtenChoice(unit, exercise)
        : undefined;
  return text ? { ...text, explanation } : exerciseQuestion(exercise, rng);
}

// Another exercise to write on the same rule, best one not missed itself. The sentences of the
// boss stay its own, and a sentence about oneself practises no rule in particular.
function sameRule(
  unit: GrammarUnit,
  { id, rule }: Exercise,
  waiting: readonly string[],
  rng: Rng,
): Exercise | undefined {
  const others = unitExercises(unit).filter(
    (other) =>
      rule &&
      other.rule === rule &&
      other.type === 'text' &&
      other.id !== id &&
      !/^(boss|micro)-/.test(other.id),
  );
  return (
    pick(
      others.filter((other) => !waiting.includes(other.id)),
      rng,
    ) ?? pick(others, rng)
  );
}

const askExercise =
  (unit: GrammarUnit, exercise: Exercise, waiting: readonly string[]): Ask =>
  (step, rng) => {
    if (step === 'again') return written(unit, exercise, rng);
    if (step === 'hear') return undefined;
    const other = sameRule(unit, exercise, waiting, rng);
    return other && written(unit, other, rng);
  };

// One question on a missed item of the unit. It always names that item, also when it is another
// exercise on its rule. `waiting`: everything on the list.
export function mistakeQuestion(
  step: MistakeStep,
  unit: GrammarUnit,
  item: string,
  waiting: readonly string[] = [],
  rng: Rng = Math.random,
): Question | undefined {
  const name = withoutEar(item);
  const heard = isByEar(item);
  const word = unit.words.find(({ w }) => w === name);
  const phrase = unit.phrases.find(({ id }) => id === name);
  const exercise = unitExercises(unit).find(({ id }) => id === name);
  const ask = word
    ? askWord(unit, word, heard)
    : phrase
      ? askPhrase(phrase, heard)
      : exercise && askExercise(unit, exercise, waiting);
  const question = ask?.(step, rng);
  if (!question) return undefined;
  const asked = { ...question, item };
  if ('mistake' in asked) delete asked.mistake;
  if (asked.kind === 'text') delete asked.clue;
  return asked;
}
