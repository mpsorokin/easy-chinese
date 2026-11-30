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
  // Result of the last finished load; `attempt` ties it to a specific retry.
  const [state, setState] = useState<{
    c: string;
    attempt: number;
    ok: boolean;
  } | null>(null);
  const [attempt, setAttempt] = useState(0);
  // A new array every render; the joined characters keep the effect from rerunning.
  const neighborKey = neighbors.join('');

  useEffect(() => {
    let cancelled = false;
    loadCharData(c)
      .then(
        () => !cancelled && setState({ c, attempt, ok: true }),
        (err: unknown) => {
          console.error(err);
          if (!cancelled) setState({ c, attempt, ok: false });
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
  const data = getCachedCharData(c);
  if (data) return { status: 'ready', data, retry };
  if (state?.c === c && state.attempt === attempt && !state.ok)
    return { status: 'error', data: null, retry };
  return { status: 'loading', data: null, retry };
}
