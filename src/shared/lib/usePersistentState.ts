import { useEffect, useState, useSyncExternalStore } from 'react';
import type { Normalizer, Store } from '@/shared/lib/storage.ts';

type SetValue<T> = (next: T | ((prev: T) => T)) => void;

const ownTab = () => () => {};

// useState backed by a store key. By default every reader of the key, in this tab and in
// others, sees the same value (see storage.ts), so a setting changed in one place shows up
// everywhere. Turn sync off for per-tab state such as the open character: the component
// then keeps its own copy and only writes it back.
export function usePersistentState<
  Schema extends Record<string, unknown>,
  K extends keyof Schema & string,
>(
  store: Store<Schema>,
  key: K,
  normalize: Normalizer<Schema[K]>,
  {
    sync = true,
    initial,
  }: {
    sync?: boolean;
    // Per-tab state only: used instead of the stored value on mount (and then stored).
    initial?: Schema[K];
  } = {},
): readonly [Schema[K], SetValue<Schema[K]>] {
  const stored = store.key(key, normalize);
  const shared = useSyncExternalStore(
    sync ? stored.subscribe : ownTab,
    stored.get,
  );
  const [own, setOwn] = useState(() =>
    initial !== undefined ? initial : stored.get(),
  );
  // The per-tab copy is written back whenever it changes (and once on mount, for `initial`).
  useEffect(() => {
    if (!sync) stored.set(own);
  }, [sync, stored, own]);

  const set: SetValue<Schema[K]> = (next) => {
    if (!sync) setOwn(next);
    else
      stored.set(
        typeof next === 'function'
          ? (next as (prev: Schema[K]) => Schema[K])(stored.get())
          : next,
      );
  };
  return [sync ? shared : own, set] as const;
}
