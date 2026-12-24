// The rounds of a unit as the questions of a quiz. Randomness comes in as `rng`.
import {
  byEar,
  choice,
  isByEar,
  withoutEar,
  type ChoiceQuestion,
  type Question,
  type Rng,
  type TextQuestion,
} from '@/entities/exercise/@x/grammar.ts';
import {
  linePinyin,
  lineSentence,
  lineText,
  lineWords,
} from '@/entities/grammar/model/line.ts';
import { readingOf } from '@/entities/grammar/model/readings.ts';
import type {
  Exercise,
  GrammarUnit,
  Phrase,
  SessionId,
  UnitWord,
} from '@/entities/grammar/model/types.ts';
import { unitExercises } from '@/entities/grammar/model/units.ts';
import { t } from '@/shared/i18n/index.ts';
import { shuffle } from '@/shared/lib/index.ts';

const HAN = /\p{Script=Han}/u;
// "学习汉语" and "两点" are Chinese; "晚上 must stand before 八点" is not.
export const isChinese = (text: string) =>
  HAN.test(text) && !/[a-z]/iu.test(text);

// The missing word of a sentence.
export const GAP = '＿＿';

export const reveal = (line: string, en?: string) =>
  `${lineSentence(line)} · ${linePinyin(line)}${en ? ` — ${en}` : ''}`;

const wrongOf = <T>(all: readonly T[], one: T, rng: Rng) =>
  shuffle(
    all.filter((other) => other !== one),
    rng,
  ).slice(0, 3);

// The other words that may be offered with one: those near in meaning (经常, 常常) are not.
const apart = (unit: GrammarUnit, word: UnitWord) => {
  const close = unit.near.filter((group) => group.includes(word.w)).flat();
  return unit.words.filter(
    (other) => other !== word && !close.includes(other.w),
  );
};

// The words to use are chosen from their meaning; the ones to recognize, the other way.
export function wordQuestion(
  unit: GrammarUnit,
  word: UnitWord,
  rng: Rng,
): ChoiceQuestion {
  const { w, en, core } = word;
  const others = wrongOf(
    apart(unit, word).filter((other) => other.core === core),
    word,
    rng,
  );
  return {
    kind: 'choice',
    ...(core
      ? {
          mode: 'toWord',
          optionLang: 'zh',
          prompt: en,
          ...choice(
            w,
            others.map((other) => other.w),
            rng,
          ),
        }
      : {
          prompt: w,
          hint: readingOf(w),
          ...choice(
            en,
            others.map((other) => other.en),
            rng,
          ),
        }),
    reveal: reveal(w, en),
    audio: { text: w, afterAnswer: core },
    item: w,
  };
}

// Heard only. The options are the words that sound the most alike: with a character in common.
export function heardWord(
  unit: GrammarUnit,
  word: UnitWord,
  rng: Rng,
): ChoiceQuestion {
  const { w, en } = word;
  const alike = (other: UnitWord) =>
    [...other.w].some((char) => w.includes(char)) ? 0 : 1;
  const others = shuffle(apart(unit, word), rng).sort(
    (a, b) => alike(a) - alike(b),
  );
  return {
    kind: 'choice',
    mode: 'listenOnly',
    prompt: w,
    hint: readingOf(w),
    ...choice(
      en,
      others.slice(0, 3).map((other) => other.en),
      rng,
    ),
    reveal: reveal(w, en),
    audio: { text: w },
    item: w,
    mistake: byEar(w),
  };
}

// One of the word's examples without it. The English tells which word is missing.
export function missingWord(
  unit: GrammarUnit,
  word: UnitWord,
  rng: Rng,
): ChoiceQuestion {
  const { w, examples } = word;
  const [example] = shuffle(examples, rng);
  const { zh, en } = example!;
  const others = wrongOf(apart(unit, word), word, rng);
  return {
    kind: 'choice',
    label: t.grammar.ask.missing,
    optionLang: 'zh',
    prompt: lineSentence(zh).replace(w, GAP),
    hint: en,
    ...choice(
      w,
      others.map((other) => other.w),
      rng,
    ),
    reveal: reveal(zh, en),
    audio: { text: lineText(zh), afterAnswer: true },
    item: w,
  };
}

const phraseBase = ({ id, zh, en }: Phrase) => ({
  prompt: en,
  reveal: reveal(zh, en),
  audio: { text: lineText(zh), afterAnswer: true },
  item: id,
});

const phraseChoice = (
  unit: GrammarUnit,
  phrase: Phrase,
  rng: Rng,
): ChoiceQuestion => ({
  ...phraseBase(phrase),
  kind: 'choice',
  mode: 'toWord',
  label: t.grammar.ask.phrase,
  optionLang: 'zh',
  ...choice(
    lineText(phrase.zh),
    wrongOf(unit.phrases, phrase, rng).map(({ zh }) => lineText(zh)),
    rng,
  ),
});

export const phraseText = (phrase: Phrase): TextQuestion => ({
  ...phraseBase(phrase),
  kind: 'text',
  label: t.grammar.ask.type,
  answer: lineText(phrase.zh),
  accept: [phrase.accept],
  clue: linePinyin(phrase.zh),
});

export const phraseDictation = (phrase: Phrase): TextQuestion => {
  const text = lineText(phrase.zh);
  return {
    ...phraseBase(phrase),
    kind: 'text',
    label: t.grammar.ask.dictation,
    prompt: text,
    listen: true,
    answer: text,
    accept: [],
    clue: phrase.en,
    audio: { text },
    mistake: byEar(phrase.id),
  };
};

const WORD_ROUNDS = [wordQuestion, heardWord, missingWord] as const;

export function exerciseQuestion(exercise: Exercise, rng: Rng): Question {
  const { id, explanation } = exercise;
  if (exercise.type === 'order') {
    const cells = lineWords(exercise.zh).map(({ w }) => w);
    return {
      kind: 'build',
      mode: 'order',
      prompt: exercise.en,
      cells,
      blanks: cells.map((_, k) => k),
      tiles: shuffle(cells, rng),
      tileLang: 'zh',
      also: [...exercise.also],
      reveal: reveal(exercise.zh, exercise.en),
      explanation,
      audio: { text: lineText(exercise.zh), afterAnswer: true },
      item: id,
    };
  }
  if (exercise.type === 'text') {
    const { prompt, source, zh, accept, exact, clue } = exercise;
    return {
      kind: 'text',
      label: source ? t.grammar.ask.change : t.grammar.ask.type,
      prompt,
      ...(source && { source }),
      answer: lineSentence(zh),
      accept: [...accept],
      ...(exact && { exact }),
      ...(clue && { clue }),
      reveal: reveal(zh),
      explanation,
      audio: { text: lineText(zh), afterAnswer: true },
      item: id,
    };
  }
  const { prompt, hint, listen, say, right, wrong } = exercise;
  const toChinese = isChinese(right);
  const whole = prompt.includes(GAP) ? prompt.replace(GAP, right) : undefined;
  const spoken =
    say ??
    whole ??
    (toChinese ? right : isChinese(prompt) ? prompt : undefined);
  return {
    kind: 'choice',
    ...(listen
      ? {
          mode: 'listenOnly',
          ...(exercise.rule === 'clock' && { label: t.grammar.ask.time }),
        }
      : isChinese(prompt)
        ? {}
        : { mode: 'toWord', label: t.grammar.ask.choose }),
    ...(toChinese && { optionLang: 'zh' }),
    prompt,
    ...(hint && { hint }),
    ...choice(right, [...wrong], rng),
    reveal: whole
      ? `${whole}${hint ? ` — ${hint}` : ''}`
      : toChinese
        ? right
        : `${prompt} — ${right}`,
    explanation,
    ...(spoken && {
      audio: listen ? { text: prompt } : { text: spoken, afterAnswer: true },
    }),
    item: id,
  };
}

// One round. The drills of the boss keep their order: from choosing to writing.
export function sessionQuestions(
  unit: GrammarUnit,
  session: SessionId,
  part: number,
  rng: Rng = Math.random,
): Question[] {
  if (session === 'words')
    return shuffle(unit.words, rng).map((word) =>
      (WORD_ROUNDS[part - 1] ?? wordQuestion)(unit, word, rng),
    );
  if (session === 'phrases')
    return shuffle(unit.phrases, rng).map((phrase) =>
      part === 1
        ? phraseChoice(unit, phrase, rng)
        : part === 2
          ? phraseText(phrase)
          : phraseDictation(phrase),
    );
  const exercises = unit.drills[session][part - 1] ?? [];
  return (session === 'boss' ? exercises : shuffle(exercises, rng)).map(
    (exercise) => exerciseQuestion(exercise, rng),
  );
}

// The missed items of a unit (words, phrases and exercises by id) as questions, in the given
// order. A word or phrase missed by ear is only heard again. An item the unit no longer has is
// left out.
export function itemQuestions(
  unit: GrammarUnit,
  items: readonly string[],
  rng: Rng = Math.random,
): Question[] {
  const words = new Map(unit.words.map((word) => [word.w, word]));
  const phrases = new Map(unit.phrases.map((phrase) => [phrase.id, phrase]));
  const exercises = new Map(unitExercises(unit).map((ex) => [ex.id, ex]));
  return items.flatMap((item): Question[] => {
    const heard = isByEar(item);
    const word = words.get(withoutEar(item));
    if (word) return [(heard ? heardWord : wordQuestion)(unit, word, rng)];
    const phrase = phrases.get(withoutEar(item));
    if (phrase) return [(heard ? phraseDictation : phraseText)(phrase)];
    const exercise = exercises.get(item);
    return exercise ? [exerciseQuestion(exercise, rng)] : [];
  });
}

// A missed item as a list shows it: its Chinese, or the question with its answer where the
// Chinese alone does not say what was asked. Undefined for one taken out of the unit.
export function itemText(unit: GrammarUnit, item: string): string | undefined {
  const [question] = itemQuestions(unit, [item]);
  if (!question) return undefined;
  if (
    question.kind === 'choice' &&
    HAN.test(question.prompt) &&
    !isChinese(question.prompt)
  )
    return `${question.prompt} — ${question.options[question.answer]}`;
  const text = question.audio?.text ?? question.reveal;
  return isByEar(item) ? t.grammar.byEar(text) : text;
}

// Whether the unit still has a missed item: one taken out of it cannot be answered.
export const hasItem = (unit: GrammarUnit, item: string) =>
  unit.words.some(({ w }) => w === withoutEar(item)) ||
  unit.phrases.some(({ id }) => id === withoutEar(item)) ||
  unitExercises(unit).some(({ id }) => id === item);

// The rules behind the missed exercises, the most missed first.
export function weakRules(unit: GrammarUnit, items: readonly string[]) {
  const missed = new Set(items);
  const counts = new Map<string, number>();
  for (const { id, rule } of unitExercises(unit))
    if (rule && missed.has(id)) counts.set(rule, (counts.get(rule) ?? 0) + 1);
  return unit.rules
    .flatMap((rule) => {
      const count = counts.get(rule.id);
      return count ? [{ rule, count }] : [];
    })
    .sort((a, b) => b.count - a.count);
}
