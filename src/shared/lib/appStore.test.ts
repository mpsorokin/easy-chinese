import { describe, expect, it } from 'vitest';
import { STORAGE_KEYS, STORAGE_KEY_FAMILIES } from '@/shared/config/index.ts';
import { appStore } from '@/shared/lib/appStore.ts';

describe('storage key registry', () => {
  it('lists every key and family once', () => {
    const all = [...STORAGE_KEYS, ...STORAGE_KEY_FAMILIES];
    expect(new Set(all).size).toBe(all.length);
  });

  it('keeps fixed keys apart from the families', () => {
    for (const key of STORAGE_KEYS)
      for (const family of STORAGE_KEY_FAMILIES)
        expect(key.startsWith(family)).toBe(false);
  });

  it('accepts listed keys and refuses others at compile time', () => {
    appStore<{ progress: number } & Record<`last:${string}`, string>>();
    // @ts-expect-error: 'notListed' is not in STORAGE_KEYS
    appStore<{ progress: number; notListed: number }>();
    expect(true).toBe(true);
  });
});
