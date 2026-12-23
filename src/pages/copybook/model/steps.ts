// Copybook steps: outline is the outline visibility (1 = solid, 0 = hidden).
// One pass over a faint outline, one over a barely visible one, then solo repetitions.
type Step = { outline: number };

const SOLO_COUNT = 6;

export const STEPS: readonly Step[] = [
  { outline: 0.7 },
  { outline: 0.25 },
  ...Array.from({ length: SOLO_COUNT }, (): Step => ({ outline: 0 })),
];
