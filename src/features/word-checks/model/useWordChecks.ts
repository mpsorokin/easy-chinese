import { useEffect, useMemo, useState } from 'react';
import { saveCheckPool, useProgress } from '@/entities/practice/index.ts';
import {
  useWordDates,
  useWordStatuses,
  vocabulary,
  wordTimesValue,
} from '@/entities/vocabulary/index.ts';
import { appStore, isTime, useStoredValue } from '@/shared/lib/index.ts';
import {
  checkPlan,
  type ReadyCheck,
} from '@/features/word-checks/model/checkPlan.ts';
import { startedChecks } from '@/features/word-checks/model/checkPools.ts';
import {
  lastCheckAt,
  nextCheckAt,
} from '@/features/word-checks/model/checkTimes.ts';

const runAt = appStore<{ checksRunAt: number }>().key('checksRunAt', (raw) =>
  isTime(raw) ? raw : 0,
);

// The time, renewed every minute, for the time left and the daily check, and when the app is
// shown again.
function useCheckClock() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const renew = () => {
      if (document.visibilityState === 'visible') setNow(Date.now());
    };
    const timer = setTimeout(() => setNow(Date.now()), 60_000);
    document.addEventListener('visibilitychange', renew);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', renew);
    };
  }, [now]);
  return [now, setNow] as const;
}

// The checks as of the last look for them, and a way to look now.
export function useWordChecks() {
  const { progress } = useProgress();
  const statuses = useWordStatuses();
  const dates = useWordDates();
  const times = useStoredValue(wordTimesValue);
  const byHand = useStoredValue(runAt);
  const [now, setNow] = useCheckClock();
  const checkedAt = lastCheckAt(now, byHand);
  const checks = useMemo(() => startedChecks(progress), [progress]);
  const plan = useMemo(
    () =>
      checkPlan({
        words: vocabulary,
        statuses,
        dates,
        times,
        checks,
        checkedAt,
        now,
      }),
    [statuses, dates, times, checks, checkedAt, now],
  );
  return {
    progress,
    statuses,
    checks,
    plan,
    now,
    checkedAt,
    nextAt: nextCheckAt(now),
    checkNow: () => {
      const time = Date.now();
      runAt.set(time);
      setNow(time);
    },
  };
}

export const startCheck = ({ id, stage, words }: ReadyCheck) =>
  saveCheckPool(id, { stage, words: words.map(({ w }) => w), at: Date.now() });
