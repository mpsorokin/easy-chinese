import { DAILY_GOAL } from '@/entities/practice/index.ts';
import {
  activityLevel,
  SectionHeading,
  type CalendarDay,
} from '@/widgets/stats/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';

// The activity calendar of the last weeks, one square per day shaded by its XP.
export default function ActivityCard({
  calendar,
  activeDays,
  periods,
  weeks,
  onWeeksChange,
  hasHistory,
}: {
  calendar: readonly CalendarDay[][];
  activeDays: number;
  periods: readonly number[];
  weeks: number;
  onWeeksChange: (weeks: number) => void;
  hasHistory: boolean;
}) {
  return (
    <section
      className="study-card stats-card stats-activity"
      aria-labelledby="stats-activity"
    >
      <SectionHeading
        id="stats-activity"
        icon="calendar"
        title={t.stats.activity}
      >
        <label className="stats-period">
          <span className="visually-hidden">{t.stats.activityPeriod}</span>
          <select
            value={weeks}
            onChange={(event) =>
              onWeeksChange(Number(event.currentTarget.value))
            }
          >
            {periods.map((period) => (
              <option key={period} value={period}>
                {t.stats.lastWeeks(period)}
              </option>
            ))}
          </select>
          <WriteIcon name="chevron" />
        </label>
      </SectionHeading>
      <div
        className="stats-calendar"
        role="img"
        aria-label={t.stats.activityLabel(activeDays, weeks)}
      >
        {calendar.map((week) => (
          <div key={week[0]?.day} className="stats-week">
            {week.map(({ day, activity }) => (
              <span
                key={day}
                data-level={activityLevel(activity, DAILY_GOAL)}
                title={t.stats.dayTitle(
                  day,
                  activity?.xp ?? 0,
                  activity?.chars ?? 0,
                  activity?.answers ?? 0,
                )}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="stats-activity-footer">
        <div className="stats-legend" aria-hidden>
          {t.stats.less}
          <span className="stats-legend-scale">
            {[0, 1, 2, 3, 4].map((level) => (
              <span key={level} data-level={level} />
            ))}
          </span>
          {t.stats.more}
        </div>
        {!hasHistory && (
          <p className="stats-empty">
            <WriteIcon name="info" />
            {t.stats.historyNote}
          </p>
        )}
      </div>
    </section>
  );
}
