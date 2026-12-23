// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createStore } from '@/shared/lib/storage.ts';
import {
  storageUsed,
  useStorageUsed,
} from '@/pages/user/account/model/storageUsage.ts';

const vendor = (name: string) =>
  vi.spyOn(navigator, 'vendor', 'get').mockReturnValue(name);

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('storageUsed', () => {
  it('counts the characters of every key and value', () => {
    vendor('Google Inc.');
    expect(storageUsed()).toBe(0);
    localStorage.setItem('hanzi:a', '你好');
    localStorage.setItem('other', 'abc');
    expect(storageUsed()).toBe(9 + 8);
  });

  it('counts a text with Chinese twice in WebKit', () => {
    vendor('Apple Computer, Inc.');
    localStorage.setItem('hanzi:a', 'x你');
    localStorage.setItem('other', 'abc');
    expect(storageUsed()).toBe(7 + 2 * 2 + 8);
  });

  it('is 0 when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'key').mockImplementation(() => {
      throw new Error('denied');
    });
    localStorage.setItem('a', 'b');
    expect(storageUsed()).toBe(0);
  });
});

it('follows the writes of the app', () => {
  vendor('');
  const { result } = renderHook(() => useStorageUsed());
  expect(result.current).toBe(0);
  act(() => createStore<{ n: number }>('p:').set('n', 123));
  expect(result.current).toBe('p:n'.length + 3);
});
