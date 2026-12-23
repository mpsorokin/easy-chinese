import { expect, it } from 'vitest';
import { drawExamples } from './order.ts';

const cards = [{ examples: [1, 2, 3, 4, 5, 6, 7, 8] }, { examples: [9, 10] }];

it('draws different examples of each card in a random order', () => {
  const draws = Array.from({ length: 50 }, () => drawExamples(cards, 4));
  for (const [first, second] of draws) {
    expect(new Set(first).size).toBe(4);
    expect(cards[0]!.examples).toEqual(expect.arrayContaining([...first!]));
    expect([...second!].sort((a, b) => a - b)).toEqual([9, 10]);
  }
  expect(new Set(draws.map(([first]) => first!.join())).size).toBeGreaterThan(
    1,
  );
});

it('keeps all the examples in order without a count', () => {
  expect(drawExamples(cards)).toEqual(cards.map(({ examples }) => examples));
});
