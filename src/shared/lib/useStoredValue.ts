import { useSyncExternalStore } from 'react';
import type { StoredValue } from '@/shared/lib/storage.ts';

// The current value of a stored key; the component renders again whenever it changes,
// in this tab or in another one (see storage.ts).
export const useStoredValue = <T>(stored: StoredValue<T>): T =>
  useSyncExternalStore(stored.subscribe, stored.get);
