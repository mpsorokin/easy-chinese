import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { startPeriod, type PeriodState } from '@/pages/stats/model/period.ts';

export const DAYS_PAGE = 7;

// How the reader has set the page up.
export type StatsView = {
  period: PeriodState;
  shown: number; // days listed
  // The days opened or closed by hand; the others are as the list has them.
  toggled: Readonly<Record<string, boolean>>;
};

const viewOf = (period: PeriodState): StatsView => ({
  period,
  shown: DAYS_PAGE,
  toggled: {},
});

// The views of this tab by history entry, so that Back from a lesson finds the page as it was
// left, while a new visit starts afresh. Not stored: a reload starts afresh too.
const views = new Map<string, StatsView>();
export const _forgetStatsViews = () => views.clear();

export function useStatsView(today: string) {
  const { key } = useLocation();
  const [view, setView] = useState(
    () => views.get(key) ?? viewOf(startPeriod(today)),
  );
  useEffect(() => {
    views.set(key, view);
  }, [key, view]);
  return {
    view,
    // Another period starts again from its latest days.
    setPeriod: (period: PeriodState) => setView(viewOf(period)),
    showMore: () =>
      setView((prev) => ({ ...prev, shown: prev.shown + DAYS_PAGE })),
    toggleDay: (day: string, open: boolean) =>
      setView((prev) => ({
        ...prev,
        toggled: { ...prev.toggled, [day]: open },
      })),
  };
}
