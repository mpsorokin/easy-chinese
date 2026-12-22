import { expect, it, vi } from 'vitest';
import { loadOnce } from '@/shared/lib/data/loadOnce.ts';

it('loads each key once and records the value for use()', async () => {
  const load = vi.fn((key: string) => Promise.resolve(key.toUpperCase()));
  const get = loadOnce(load);
  const first = get('a');
  expect(get('a')).toBe(first);
  expect(await first).toBe('A');
  expect(await get('b')).toBe('B');
  expect(load).toHaveBeenCalledTimes(2);
  expect(first).toMatchObject({ status: 'fulfilled', value: 'A' });
});

it('keeps a failure for the same key', async () => {
  const load = vi.fn(() => Promise.reject(new Error('offline')));
  const get = loadOnce(load);
  await expect(get('a')).rejects.toThrow('offline');
  await expect(get('a')).rejects.toThrow('offline');
  expect(load).toHaveBeenCalledTimes(1);
});
