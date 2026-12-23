import { shuffle } from '@/shared/lib/index.ts';

// The sentences each card shows for a round: `count` of its own at random and in a random
// order, or, without a `count`, all of them as they are.
export const drawExamples = <T>(
  cards: readonly { examples: readonly T[] }[],
  count?: number,
  rng: () => number = Math.random,
): (readonly T[])[] =>
  cards.map(({ examples }) =>
    count === undefined ? examples : shuffle(examples, rng).slice(0, count),
  );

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
