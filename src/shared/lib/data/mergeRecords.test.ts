import { expect, it } from 'vitest';
import { mergeRecords } from '@/shared/lib/data/mergeRecords.ts';

it('combines the keys both maps have and keeps the rest', () => {
  expect(mergeRecords({ a: 1, b: 5 }, { b: 2, c: 3 }, Math.max)).toEqual({
    a: 1,
    b: 5,
    c: 3,
  });
  expect(mergeRecords(undefined, undefined, Math.max)).toEqual({});
});

it('keeps an imported __proto__ key away from the prototype', () => {
  const incoming = JSON.parse('{"__proto__": {"x": 1}}') as Record<
    string,
    object
  >;
  const merged = mergeRecords<object>({}, incoming, (a) => a);
  expect(Object.getPrototypeOf(merged)).toBe(Object.prototype);
  expect('x' in merged).toBe(false);
});
