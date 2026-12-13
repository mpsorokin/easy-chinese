import { useSyncExternalStore } from 'react';
import type { Normalizer, Store } from '@/shared/lib/storage.ts';

type SetValue<T> = (next: T | ((prev: T) => T)) => void;

// useState backed by a store key. Every reader of the key, in this tab and in others, sees
// the same value (see storage.ts), so a setting changed in one place shows up everywhere.
// Per-tab state (such as the copybook's open character) is a plain useState written back
// to the key instead.
export function usePersistentState<
  Schema extends Record<string, unknown>,
  K extends keyof Schema & string,
>(
  store: Store<Schema>,
  key: K,
  normalize: Normalizer<Schema[K]>,
): readonly [Schema[K], SetValue<Schema[K]>] {
  const stored = store.key(key, normalize);
  const value = useSyncExternalStore(stored.subscribe, stored.get);
  const set: SetValue<Schema[K]> = (next) => {
    stored.set(
      typeof next === 'function'
        ? (next as (prev: Schema[K]) => Schema[K])(stored.get())
        : next,
    );
  };
  return [value, set] as const;
}
