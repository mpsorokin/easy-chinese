type Listener<Args extends unknown[]> = (...args: Args) => void;

// A list of listeners outside React: the subscribe/emit pair of a module that keeps its own
// state (for useSyncExternalStore) or announces events. `subscribe` returns a function that
// unsubscribes.
export function createSignal<Args extends unknown[] = []>() {
  const listeners = new Set<Listener<Args>>();
  const subscribe = (listener: Listener<Args>) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };
  const emit = (...args: Args) => {
    for (const listener of listeners) listener(...args);
  };
  return { subscribe, emit };
}
