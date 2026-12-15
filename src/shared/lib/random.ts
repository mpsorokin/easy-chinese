// A shuffled copy of `list` (Fisher–Yates). Randomness comes in as `rng` (Math.random by
// default) so tests can fix it.
export function shuffle<T>(
  list: readonly T[],
  rng: () => number = Math.random,
): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
