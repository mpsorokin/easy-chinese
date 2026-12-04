// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createStore } from '@/shared/lib/storage.ts';

describe('stored values', () => {
  const normalize = vi.fn((raw: unknown) =>
    typeof raw === 'number' ? raw : 0,
  );
  const store = createStore<{ n: number; list: number[] }>('test:');
  const value = store.key('n', normalize);
  const otherTab = (n: number) => {
    localStorage.setItem('test:n', JSON.stringify(n));
    window.dispatchEvent(new StorageEvent('storage', { key: 'test:n' }));
  };

  beforeEach(() => {
    localStorage.clear();
    value.reset();
    normalize.mockClear();
  });

  it('is one entry per key, shared by every reader', () => {
    expect(store.key('n', normalize)).toBe(value);
    store.set('n', 4);
    expect(value.get()).toBe(4);
  });

  it('shares one copy and notifies subscribers on write', () => {
    const seen: number[] = [];
    const stop = value.subscribe(() => seen.push(value.get()));
    value.set(2);
    value.update((n) => n + 1);
    expect(value.get()).toBe(3);
    expect(localStorage.getItem('test:n')).toBe('3');
    expect(seen).toEqual([2, 3]);
    stop();
  });

  it('normalizes again only when the stored text changes', () => {
    const list = store.key('list', (raw) =>
      Array.isArray(raw) ? (raw as number[]) : [],
    );
    localStorage.setItem('test:list', '[1]');
    const first = list.get();
    expect(list.get()).toBe(first); // a stable snapshot for useSyncExternalStore
    localStorage.setItem('test:list', '[2]');
    expect(list.get()).toEqual([2]);
  });

  it('notifies subscribers of a write from another tab', () => {
    const onChange = vi.fn();
    const stop = value.subscribe(onChange);
    otherTab(5);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(value.get()).toBe(5);
    stop();
  });

  it('never keeps a stale copy, even with nobody listening', () => {
    expect(value.get()).toBe(0);
    otherTab(7);
    expect(value.get()).toBe(7);
  });

  it('keeps a value in memory when storage refuses the write', () => {
    const setItem = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });
    value.set(9);
    expect(value.get()).toBe(9);
    setItem.mockRestore();
  });

  it('listens to other tabs once per key, not once per subscriber', () => {
    const add = vi.spyOn(window, 'addEventListener');
    const stops = [value.subscribe(() => {}), value.subscribe(() => {})];
    expect(add.mock.calls.filter(([type]) => type === 'storage')).toHaveLength(
      1,
    );
    for (const stop of stops) stop();
    add.mockRestore();
  });
});
