// Where the learner stopped, on this device only: how an unfinished round has gone so far, the
// text of an answer said in the learner's own words, the hint already taken and the line
// reached in a story. The questions of a round are kept with every other unfinished round
// (entities/practice).
import { clearQuiz } from '@/entities/practice/index.ts';
import { OUTCOMES, type Outcome } from '@/entities/story-path/index.ts';
import {
  appStore,
  isCount,
  isRecord,
  useStoredValue,
} from '@/shared/lib/index.ts';

// A round of answers in the learner's own words.
export type SayPlace = {
  tasks: string[];
  done: number; // tasks judged so far
  text: string; // of the answer being written
  shown?: true; // the model answer is open
};

// How the tasks of a round went, from its first answer until its result has been shown.
export type Attempt = {
  results: Record<string, Outcome>; // by the id of the task
  sealed?: true; // one of the answers earned the seal
};

type Places = {
  attempts: Record<string, Attempt>; // by round, like `say` and `hints`
  say: Record<string, SayPlace>;
  hints: Record<string, string>; // the task whose hint was opened
  reading: Record<string, number>; // the line reached in a story, from 0
};

const entries = <T>(raw: unknown, is: (x: unknown) => x is T) =>
  Object.fromEntries(
    Object.entries(isRecord(raw) ? raw : {}).filter(
      (entry): entry is [string, T] => entry[0].length <= 80 && is(entry[1]),
    ),
  );

const isSayPlace = (x: unknown): x is SayPlace =>
  isRecord(x) &&
  Array.isArray(x.tasks) &&
  x.tasks.every((task) => typeof task === 'string') &&
  isCount(x.done) &&
  x.done < x.tasks.length &&
  typeof x.text === 'string' &&
  (x.shown === undefined || x.shown === true);

const isAttempt = (x: unknown): x is Attempt =>
  isRecord(x) &&
  isRecord(x.results) &&
  Object.values(x.results).every((result) =>
    OUTCOMES.some((outcome) => outcome === result),
  ) &&
  (x.sealed === undefined || x.sealed === true);

const isString = (x: unknown): x is string => typeof x === 'string';

const normalizePlaces = (raw: unknown): Places => {
  const saved = isRecord(raw) ? raw : {};
  return {
    attempts: entries(saved.attempts, isAttempt),
    say: entries(saved.say, isSayPlace),
    hints: entries(saved.hints, isString),
    reading: entries(saved.reading, isCount),
  };
};

const places = appStore<{ storyPathPlaces: Places }>().key(
  'storyPathPlaces',
  normalizePlaces,
);

const without = <T>(record: Record<string, T>, key: string) =>
  Object.fromEntries(Object.entries(record).filter(([other]) => other !== key));

const put = <K extends keyof Places>(
  field: K,
  key: string,
  value: Places[K][string],
) =>
  places.update((saved) => ({
    ...saved,
    [field]: { ...saved[field], [key]: value },
  }));

export const roundAttempt = (round: string) => places.get().attempts[round];
export const saveAttempt = (round: string, attempt: Attempt) =>
  put('attempts', round, attempt);

export const sayPlace = (round: string) => places.get().say[round];
export const saveSayPlace = (round: string, place: SayPlace) =>
  put('say', round, place);

export const hintAt = (round: string) => places.get().hints[round];
export const saveHint = (round: string, task: string) =>
  put('hints', round, task);

// Forgets all that is kept of a round.
export function clearRound(round: string) {
  clearQuiz(round);
  places.update(({ attempts, say, hints, reading }) => ({
    attempts: without(attempts, round),
    say: without(say, round),
    hints: without(hints, round),
    reading,
  }));
}

export const useReadingPlace = (story: string): number | undefined =>
  useStoredValue(places).reading[story];
export const readingPlace = (story: string) => places.get().reading[story];
// Going back up a text does not lose the place: only a line further on replaces it, or the
// start (0) once the text has been read.
export const saveReadingPlace = (story: string, line: number) => {
  if (line === 0 ? readingPlace(story) : line > (readingPlace(story) ?? 0))
    put('reading', story, line);
};
