import { expect, it, vi } from 'vitest';
import { createSignal } from '@/shared/lib/data/signal.ts';

it('calls every listener until it unsubscribes', () => {
  const signal = createSignal<[string]>();
  const [first, second] = [vi.fn(), vi.fn()];
  const stop = signal.subscribe(first);
  signal.subscribe(second);
  signal.emit('a');
  stop();
  signal.emit('b');
  expect(first.mock.calls).toEqual([['a']]);
  expect(second.mock.calls).toEqual([['a'], ['b']]);
});
