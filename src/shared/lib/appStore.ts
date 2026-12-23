import { STORAGE_PREFIX, type StorageKey } from '@/shared/config/index.ts';
import { createStore, type Store } from './storage.ts';

type Unregistered<Schema> = Exclude<keyof Schema, StorageKey>;

// The app's own store (`hanzi:` keys). Every key of the schema must be listed in
// STORAGE_KEYS or STORAGE_KEY_FAMILIES (shared/config/storage.ts); an unlisted one is a
// type error naming it.
export const appStore = <Schema extends Record<string, unknown>>(
  ..._unlisted: [Unregistered<Schema>] extends [never]
    ? []
    : [`Add to STORAGE_KEYS: ${Unregistered<Schema> & string}`]
): Store<Schema> => createStore<Schema>(STORAGE_PREFIX);
