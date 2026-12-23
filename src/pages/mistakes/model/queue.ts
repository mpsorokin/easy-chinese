// The queues a list of mistakes is worked through in: at most QUEUE_MAX words each, every
// word with every type of exercise, all in random order.
import type { ChoiceQuestion, Question } from '@/entities/exercise/index.ts';
import type { QuizAnswer } from '@/entities/practice/index.ts';
import { shuffle } from '@/shared/lib/index.ts';

export const QUEUE_MAX = 6;

type Rng = () => number;

type Round = {
  questions: readonly Question[];
  answers: readonly QuizAnswer[];
};
export type PlacedQueue<Entry, Saved> = {
  entries: Entry[];
  saved?: { key: string; round: Saved }; // when it was left midway
};

// The words waiting, cut into queues, in the order of the list. An unfinished queue (`saved`,
// by session key) stays as it is with the words it has left; one with a word no longer
// waiting (worked through on another device) is ignored.
export function splitQueues<Entry, Saved extends Round>(
  waiting: readonly Entry[],
  itemOf: (entry: Entry) => string,
  saved: readonly (readonly [key: string, round: Saved])[] = [],
): PlacedQueue<Entry, Saved>[] {
  const free = new Map(waiting.map((entry) => [itemOf(entry), entry]));
  const queues: PlacedQueue<Entry, Saved>[] = [];
  for (const [key, round] of saved) {
    const left = itemsLeft(round);
    if (!left.size || ![...left].every((item) => free.has(item))) continue;
    const entries = waiting.filter((entry) => left.has(itemOf(entry)));
    for (const item of left) free.delete(item);
    queues.push({ entries, saved: { key, round } });
  }
  const rest = [...free.values()];
  for (let i = 0; i < rest.length; i += QUEUE_MAX)
    queues.push({ entries: rest.slice(i, i + QUEUE_MAX) });
  const place = ({ entries }: PlacedQueue<Entry, Saved>) =>
    waiting.indexOf(entries[0]!);
  return queues.sort((a, b) => place(a) - place(b));
}

export const itemsOf = (questions: readonly Question[]): Set<string> =>
  new Set(questions.flatMap(({ item }) => item ?? []));

// The words an unfinished queue still asks about.
export const itemsLeft = (round: Round) =>
  itemsOf(round.questions.slice(round.answers.length));

export const queueQuestions = <Entry, Step>(
  entries: readonly Entry[],
  steps: readonly Step[],
  ask: (step: Step, entry: Entry) => Question | undefined,
  rng: Rng = Math.random,
): Question[] =>
  shuffle(
    entries.flatMap((entry) => steps.flatMap((step) => ask(step, entry) ?? [])),
    rng,
  );

// The same options in another order, so that their places cannot be remembered.
function reorder(q: ChoiceQuestion, rng: Rng): ChoiceQuestion {
  const order = shuffle([...q.options.keys()], rng);
  const { optionAudio } = q;
  return {
    ...q,
    options: order.map((k) => q.options[k]!),
    answer: order.indexOf(q.answer),
    ...(optionAudio && { optionAudio: order.map((k) => optionAudio[k]!) }),
  };
}

// Puts the missed question `index` back at a random place among those still to come, not
// right after itself unless it was the last one.
export function withRetry(
  questions: readonly Question[],
  index: number,
  rng: Rng = Math.random,
): Question[] {
  const missed = questions[index];
  if (!missed) return [...questions];
  const first = Math.min(index + 2, questions.length);
  const at = first + Math.floor(rng() * (questions.length - first + 1));
  return [
    ...questions.slice(0, at),
    missed.kind === 'choice' ? reorder(missed, rng) : missed,
    ...questions.slice(at),
  ];
}
