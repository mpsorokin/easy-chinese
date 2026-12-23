import type { ReactNode } from 'react';
import type { Activity } from '@/entities/practice/index.ts';
import { activitySummary } from '@/pages/stats/model/activityLog.ts';
import { dayTime } from '@/pages/stats/model/period.ts';
import { t } from '@/shared/i18n/index.ts';
import { formatDay } from '@/shared/lib/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';

// One day of the list: its totals, and its activities once opened.
export default function DayGroup({
  day,
  activities,
  open,
  onToggle,
  children,
}: {
  day: string;
  activities: readonly Activity[];
  open: boolean;
  onToggle: (open: boolean) => void;
  children: ReactNode;
}) {
  const { seconds, accuracy } = activitySummary(activities);
  return (
    <details
      className="stats-day"
      open={open}
      // The browser has changed it already; it also reports a day shown open from the start.
      onToggle={({ currentTarget }) => {
        if (currentTarget.open !== open) onToggle(currentTarget.open);
      }}
    >
      <summary>
        <h3>{formatDay(dayTime(day))}</h3>
        <span>
          {t.stats.daySummary(
            activities.length,
            seconds,
            accuracy === undefined ? undefined : Math.round(100 * accuracy),
          )}
        </span>
        <WriteIcon name="chevron" />
      </summary>
      <ul role="list">{children}</ul>
    </details>
  );
}
