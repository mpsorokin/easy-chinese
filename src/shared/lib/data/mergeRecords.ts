type Entries<T> = Readonly<Partial<Record<string, T>>>;

// Two maps of saved entries as one: `combine` settles the keys both have. Built with
// fromEntries, so no key of an imported file can touch the prototype.
export function mergeRecords<T>(
  current: Entries<T> | undefined,
  incoming: Entries<T> | undefined,
  combine: (current: T, incoming: T) => T,
): Record<string, T> {
  const merged = new Map<string, T>();
  for (const map of [current, incoming])
    for (const [key, value] of Object.entries(map ?? {})) {
      if (value === undefined) continue;
      const saved = merged.get(key);
      merged.set(key, saved === undefined ? value : combine(saved, value));
    }
  return Object.fromEntries(merged);
}
