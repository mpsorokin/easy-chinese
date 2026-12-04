import { useEffect, useState } from 'react';
import type { CharacterJson } from 'hanzi-writer';
import {
  getCachedCharData,
  loadCharData,
  prefetchCharData,
} from '@/entities/hanzi/api/charData.ts';

type CharDataState =
  | { status: 'loading'; data: null }
  | { status: 'ready'; data: CharacterJson }
  | { status: 'error'; data: null };

/**
 * Stroke data for a character with its loading status, plus retry() after an error.
 * Also prefetches `neighbors` (the previous and next characters of the set being
 * practised), so ‹ › navigation is instant.
 */
export function useCharData(
  c: string,
  neighbors: readonly string[] = [],
): CharDataState & { retry: () => void } {
  // Result of the last finished load; `attempt` ties it to a specific retry. The data is
  // kept in state, not only read from the module cache: a render must depend on state for
  // React (and React Compiler's memoization) to see the change.
  const [state, setState] = useState<{
    c: string;
    attempt: number;
    data: CharacterJson | null;
  } | null>(null);
  const [attempt, setAttempt] = useState(0);
  // A new array every render; the joined characters keep the effect from rerunning.
  const neighborKey = neighbors.join('');

  useEffect(() => {
    let cancelled = false;
    loadCharData(c)
      .then(
        (data) => !cancelled && setState({ c, attempt, data }),
        (err: unknown) => {
          console.error(err);
          if (!cancelled) setState({ c, attempt, data: null });
        },
      )
      .finally(() => {
        if (!cancelled) prefetchCharData([...neighborKey]);
      });
    return () => {
      cancelled = true;
    };
  }, [c, attempt, neighborKey]);

  const retry = () => setAttempt((a) => a + 1);

  // The cache answers synchronously, so a cached character never shows a loading frame.
  const current = state?.c === c ? state : null;
  const data = current?.data ?? getCachedCharData(c);
  if (data) return { status: 'ready', data, retry };
  if (current?.attempt === attempt)
    return { status: 'error', data: null, retry };
  return { status: 'loading', data: null, retry };
}
