import { shuffle } from '@/shared/lib/index.ts';

// The card order shuffled again for another round, never starting with the card the
// last round ended on.
export function reshuffled(
  order: readonly number[],
  rng: () => number = Math.random,
): number[] {
  const next = shuffle(order, rng);
  if (next.length > 1 && next[0] === order.at(-1)) next.push(next.shift()!);
  return next;
}
