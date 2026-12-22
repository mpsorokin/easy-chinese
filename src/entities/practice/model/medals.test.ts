import { expect, it } from 'vitest';
import { medalProgress } from './medals.ts';

const main = (stars: number) => ({ stars, writing: false });
const writing = (stars: number) => ({ stars, writing: true });

it('gives gold for four stars everywhere except writing', () => {
  expect(medalProgress([main(4), main(5), writing(3)])).toEqual({
    done: 2,
    total: 2,
    writing: { done: 0, total: 1 },
    medal: 'gold',
  });
});

it('gives platinum once writing has four stars too', () => {
  expect(medalProgress([main(4), writing(4)]).medal).toBe('platinum');
  expect(medalProgress([main(4), writing(4), writing(0)]).medal).toBe('gold');
});

it('gives no medal below four stars, for writing alone or for nothing', () => {
  expect(medalProgress([main(3), main(5), writing(5)])).toEqual({
    done: 1,
    total: 2,
    writing: { done: 1, total: 1 },
  });
  expect(medalProgress([writing(5)]).medal).toBeUndefined();
  expect(medalProgress([]).medal).toBeUndefined();
});

it('gives gold where there is no writing', () => {
  expect(medalProgress([main(4)]).medal).toBe('gold');
});
