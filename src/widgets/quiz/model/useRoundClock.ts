import { useCallback, useEffect, useRef } from 'react';
import { saveQuizTime } from '@/entities/practice/index.ts';

type Clock = { elapsed: number; since?: number | undefined };

const read = ({ elapsed, since }: Clock) =>
  since === undefined ? elapsed : elapsed + Math.max(0, Date.now() - since);

// The time spent on a round, in ms: it runs while the page is open and visible, and goes on
// from `initial` when a saved round is resumed. Without `initial` (a round begun before
// the time was measured) the time is unknown and stays undefined.
export function useRoundClock(
  session: string,
  roundId: string,
  initial: number | undefined,
): () => number | undefined {
  const clock = useRef<Clock | undefined>(undefined);

  useEffect(() => {
    if (initial === undefined) {
      clock.current = undefined;
      return;
    }
    const current: Clock = { elapsed: initial };
    clock.current = current;
    const pause = () => {
      if (current.since === undefined) return;
      current.elapsed = read(current);
      current.since = undefined;
      saveQuizTime(session, roundId, current.elapsed);
    };
    const follow = () => {
      if (document.visibilityState === 'hidden') pause();
      else current.since ??= Date.now();
    };
    follow();
    document.addEventListener('visibilitychange', follow);
    return () => {
      document.removeEventListener('visibilitychange', follow);
      pause();
    };
  }, [session, roundId, initial]);

  return useCallback(() => clock.current && read(clock.current), []);
}
