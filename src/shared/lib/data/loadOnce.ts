// A promise that records its value once settled, the way React's use() reads it: data
// loaded before renders at once, without suspending again.
type TrackedPromise<T> = Promise<T> & { status?: 'fulfilled'; value?: T };

// Wraps a loader so each key loads once and always gives the same promise, as React's
// use() needs. A failure is kept too: use() rethrows it to the route's error page.
export function loadOnce<K, T>(load: (key: K) => Promise<T>) {
  const loaded = new Map<K, TrackedPromise<T>>();
  return (key: K): Promise<T> => {
    const known = loaded.get(key);
    if (known) return known;
    const promise: TrackedPromise<T> = load(key);
    promise.then(
      (value) => {
        promise.status = 'fulfilled';
        promise.value = value;
      },
      () => {}, // reported by use()
    );
    loaded.set(key, promise);
    return promise;
  };
}
