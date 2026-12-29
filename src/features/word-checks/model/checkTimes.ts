// When new words join the pools: every day at CHECK_HOUR, and whenever the learner asks. A
// stage that had no pool at the last look does not wait for the next one (checkPlan.ts).
// Nothing has to run at that hour. The pools follow from the words and the time of the last
// check, so the app shows the same ones whenever it is opened after it. Pure data.
import { CHECK_HOUR } from '@/shared/config/index.ts';

function atCheckHour(now: number, days: number) {
  const time = new Date(now);
  time.setHours(CHECK_HOUR, 0, 0, 0);
  time.setDate(time.getDate() + days);
  return time.getTime();
}

// The daily check that comes after `now`.
export const nextCheckAt = (now: number): number => {
  const today = atCheckHour(now, 0);
  return today > now ? today : atCheckHour(now, 1);
};

// The last check up to `now`: the daily one, or a later one made by hand.
export function lastCheckAt(now: number, byHand = 0): number {
  const today = atCheckHour(now, 0);
  const daily = today > now ? atCheckHour(now, -1) : today;
  return byHand <= now ? Math.max(daily, byHand) : daily;
}
