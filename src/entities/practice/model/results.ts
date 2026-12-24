// The best result of an exercise together with the finished rounds it comes from, wherever
// progress keeps the two. Pure data.
import { isExercise } from '@/entities/exercise/@x/practice.ts';
import {
  gradeToStars,
  starsToGrade,
} from '@/entities/practice/model/grading.ts';
import { bestStars } from '@/entities/practice/model/practiceStats.ts';
import {
  JOURNEY_KEY,
  resultRef,
  type RoundStore,
} from '@/entities/practice/model/progressKeys.ts';
import type {
  ExerciseProgress,
  Progress,
} from '@/entities/practice/model/progressTypes.ts';

// The maps of progress with the finished rounds of each store.
export const STATS_FIELD = {
  class: 'classPracticeStats',
  story: 'storyPracticeStats',
  grammar: 'grammarPracticeStats',
  check: 'checkPracticeStats',
  exercise: 'exerciseStats',
} as const satisfies Record<RoundStore, keyof Progress>;

export const roundsOf = (p: Progress, store: RoundStore, key: string) =>
  p[STATS_FIELD[store]]?.[key]?.tries ?? [];

const starsOf = (r: ExerciseProgress | undefined) =>
  r && (r.stars ?? gradeToStars(r.best));

// "1:c3p2:words" as the lesson's key and the exercise.
function lessonExercise(key: string) {
  const at = key.lastIndexOf(':');
  const exercise = key.slice(at + 1);
  return isExercise(exercise)
    ? { lesson: key.slice(0, at), exercise }
    : undefined;
}

// The best stars saved for an exercise; none for rounds that keep no score (mistakes, reviews).
function savedStars(p: Progress, store: RoundStore, key: string) {
  if (store !== 'exercise') return p[`${store}Practice`]?.[key];
  const place = lessonExercise(key);
  return starsOf(
    place ? p.lessons[place.lesson]?.[place.exercise] : p.journey?.[key],
  );
}

// Changes `draft`: the best result of an exercise is now `stars`, or none.
export function setBestStars(
  draft: Progress,
  store: RoundStore,
  key: string,
  stars: number | undefined,
) {
  const put = <T>(map: Record<string, T> | undefined, value?: T) => {
    if (!map || !Object.hasOwn(map, key)) return;
    if (value === undefined) delete map[key];
    else map[key] = value;
  };
  if (store !== 'exercise') {
    put(draft[`${store}Practice`], stars);
    return;
  }
  const last = roundsOf(draft, store, key).at(-1);
  const result = (saved: ExerciseProgress | undefined) =>
    saved && stars !== undefined
      ? { best: starsToGrade(stars), at: last?.at ?? saved.at, stars }
      : undefined;
  const place = lessonExercise(key);
  if (!place) {
    if (JOURNEY_KEY.test(key)) put(draft.journey, result(draft.journey?.[key]));
    return;
  }
  const lesson = draft.lessons[place.lesson];
  if (!lesson) return;
  const next = result(lesson[place.exercise]);
  if (next) lesson[place.exercise] = next;
  else delete lesson[place.exercise];
}

// What the finished rounds kept do not explain of a best result: it was made before they
// were kept.
export function unloggedStars(
  p: Progress,
  store: RoundStore,
  key: string,
): number | undefined {
  const saved = savedStars(p, store, key);
  return saved !== undefined && saved > bestStars(roundsOf(p, store, key))
    ? saved
    : p.unlogged?.[resultRef(store, key)];
}

// The same for the best grade of a character.
export function unloggedGrade(p: Progress, char: string): number | undefined {
  const saved = p.chars[char]?.best;
  const logged = Object.values(p.copybook ?? {}).map((day) => day[char]?.[1]);
  return saved !== undefined && logged.every((grade) => saved > (grade ?? 0))
    ? saved
    : p.unlogged?.[resultRef('char', char)];
}

// Progress with these results added to `unlogged`.
export function withUnlogged(
  p: Progress,
  results: Readonly<Record<string, number | undefined>>,
): Progress {
  const more = Object.entries(results).filter(
    (entry): entry is [string, number] =>
      entry[1] !== undefined && entry[1] !== p.unlogged?.[entry[0]],
  );
  return more.length
    ? { ...p, unlogged: { ...p.unlogged, ...Object.fromEntries(more) } }
    : p;
}
