// Typed JSON localStorage wrapper that never throws (private mode, quota, bad JSON).
// Every read goes through a normalizer, so stored data is never trusted as-is.
//
// Each localStorage key has one entry in a registry, shared by every module and component
// that reads it: a write reaches every reader of the tab at once, a write from another tab
// reaches them through the `storage` event, and nobody has to fake events or keep copies.

export type Normalizer<T> = (raw: unknown) => T;

// One stored key: its normalized value, kept in memory while the stored text is unchanged.
// set and update return false when storage refused the write (quota, private mode): the
// value then lives in this tab's memory only.
// Plain functions, not methods: they are passed around on their own (useSyncExternalStore).
export type StoredValue<T> = {
  get: () => T;
  set: (value: T) => boolean;
  update: (change: (value: T) => T) => boolean;
  // Calls onChange on every write: from this tab, or from another one (or a clear).
  subscribe: (onChange: () => void) => () => void;
  // Tests only: forget the in-memory copy.
  reset: () => void;
};

export type Store<Schema extends Record<string, unknown>> = {
  // The shared value of a key. The first normalizer given for a key is the one it keeps.
  key<K extends keyof Schema & string>(
    key: K,
    normalize: Normalizer<Schema[K]>,
  ): StoredValue<Schema[K]>;
  // raw is undefined when the key is missing, unreadable or not valid JSON.
  get<K extends keyof Schema & string>(
    key: K,
    normalize: Normalizer<Schema[K]>,
  ): Schema[K];
  set<K extends keyof Schema & string>(key: K, value: Schema[K]): void;
};

function readText(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

// Writes and returns the text now stored: the new one, or the old one when the write failed.
function writeText(key: string, text: string): string | null {
  try {
    localStorage.setItem(key, text);
    return text;
  } catch {
    return readText(key);
  }
}

function parse(text: string | null): unknown {
  if (text == null) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

// Keys whose last write the browser refused (quota, private mode, storage blocked). While
// any is left, progress lives in this tab's memory only, and the app says so.
const failedKeys = new Set<string>();
const healthListeners = new Set<() => void>();

function recordWrite(key: string, saved: boolean) {
  const before = failedKeys.size === 0;
  if (saved) failedKeys.delete(key);
  else failedKeys.add(key);
  if (before !== (failedKeys.size === 0))
    for (const onChange of healthListeners) onChange();
}

// Whether every write so far has reached storage (for useSyncExternalStore).
export const storageHealth = {
  saved: (): boolean => failedKeys.size === 0,
  subscribe: (onChange: () => void): (() => void) => {
    healthListeners.add(onChange);
    return () => healthListeners.delete(onChange);
  },
};

const registry = new Map<string, StoredValue<unknown>>();

function storedValue<T>(
  storageKey: string,
  normalize: Normalizer<T>,
): StoredValue<T> {
  const known = registry.get(storageKey);
  if (known) return known as StoredValue<T>;

  // The value is normalized again only when the stored text changes: reading the text is
  // cheap, and comparing it keeps the copy right even with no `storage` listener running.
  // `text` is undefined until the first read.
  let text: string | null | undefined;
  let value: T;
  const listeners = new Set<() => void>();
  const notify = () => {
    for (const onChange of listeners) onChange();
  };
  // `storage` fires only in other tabs; key is null after localStorage.clear().
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === storageKey) notify();
  };

  const get = (): T => {
    const now = readText(storageKey);
    if (text === undefined || now !== text) {
      text = now;
      value = normalize(parse(now));
    }
    return value;
  };
  // A failed write (quota) still keeps the value in memory for this tab: `text` is then
  // the old stored text, so the copy stays until the stored text changes.
  const set = (next: T) => {
    const json = JSON.stringify(next);
    value = next;
    text = writeText(storageKey, json);
    const saved = text === json;
    recordWrite(storageKey, saved);
    notify();
    return saved;
  };
  const entry: StoredValue<T> = {
    get,
    set,
    update: (change) => set(change(get())),
    subscribe(onChange) {
      if (listeners.size === 0) window.addEventListener('storage', onStorage);
      listeners.add(onChange);
      return () => {
        listeners.delete(onChange);
        if (listeners.size === 0)
          window.removeEventListener('storage', onStorage);
      };
    },
    reset: () => {
      text = undefined;
    },
  };
  registry.set(storageKey, entry as StoredValue<unknown>);
  return entry;
}

// Tests only: forget every in-memory copy and every refused write, as in a fresh tab.
export function _resetStoredValues(): void {
  for (const entry of registry.values()) entry.reset();
  if (failedKeys.size === 0) return;
  failedKeys.clear();
  for (const onChange of healthListeners) onChange();
}

export function createStore<Schema extends Record<string, unknown>>(
  prefix: string,
): Store<Schema> {
  return {
    key: (key, normalize) => storedValue(prefix + key, normalize),
    get: (key, normalize) => storedValue(prefix + key, normalize).get(),
    set(key, value) {
      // A key nobody has read yet has no entry; its first reader reads the stored text.
      const entry = registry.get(prefix + key);
      if (entry) entry.set(value);
      else {
        const json = JSON.stringify(value);
        recordWrite(prefix + key, writeText(prefix + key, json) === json);
      }
    },
  };
}
