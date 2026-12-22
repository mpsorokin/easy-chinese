// When a lesson or radical counts as done, and its medal. Pure data.

// Stars (of 5) an exercise needs to count as passed.
export const PASS_STARS = 4;

// Gold: every exercise except writing passed. Platinum: writing passed too.
export type Medal = 'gold' | 'platinum';

type Count = { done: number; total: number };

export type MedalProgress = Count & {
  // `done` and `total` leave writing out; it is counted here.
  writing: Count;
  medal?: Medal;
};

const count = (exercises: readonly { stars: number }[]): Count => ({
  done: exercises.filter((e) => e.stars >= PASS_STARS).length,
  total: exercises.length,
});

export function medalProgress(
  exercises: readonly { stars: number; writing: boolean }[],
): MedalProgress {
  const main = count(exercises.filter((e) => !e.writing));
  const writing = count(exercises.filter((e) => e.writing));
  if (!main.total || main.done < main.total) return { ...main, writing };
  const platinum = writing.total > 0 && writing.done === writing.total;
  return { ...main, writing, medal: platinum ? 'platinum' : 'gold' };
}
