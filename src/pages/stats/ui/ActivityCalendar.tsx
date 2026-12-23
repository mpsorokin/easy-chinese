import type { Activity } from '@/entities/practice/index.ts';
import { dayLevel } from '@/pages/stats/model/activityLog.ts';
import {
  addMonths,
  chooseDay,
  chooseMode,
  dayTime,
  inPeriod,
  monthDays,
  PERIOD_MODES,
  showMonth,
  type PeriodState,
} from '@/pages/stats/model/period.ts';
import { SectionHeading } from '@/pages/stats/ui/StatsParts.tsx';
import { t } from '@/shared/i18n/index.ts';
import { formatDate, formatMonth, formatWeekday } from '@/shared/lib/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';

// A week from any Monday, for the names of its days.
const WEEK = monthDays('2026-06').days.slice(0, 7);

// A month of days shaded by how much was practised. Choosing days here chooses the period
// the rest of the page is about.
export default function ActivityCalendar({
  days,
  period,
  today,
  onChange,
}: {
  days: ReadonlyMap<string, readonly Activity[]>;
  period: PeriodState;
  today: string;
  onChange: (period: PeriodState) => void;
}) {
  const { month, mode } = period;
  const { offset, days: dates } = monthDays(month);
  const go = (n: number) => onChange(showMonth(period, addMonths(month, n)));
  return (
    <section
      className="study-card stats-card stats-calendar"
      aria-labelledby="stats-calendar"
    >
      <SectionHeading
        id="stats-calendar"
        icon="calendar"
        title={t.stats.calendar}
      >
        <div className="stats-month">
          <button
            type="button"
            aria-label={t.stats.previousMonth}
            onClick={() => go(-1)}
          >
            <WriteIcon name="chevron" />
          </button>
          <span aria-live="polite">{formatMonth(dayTime(`${month}-01`))}</span>
          <button
            type="button"
            aria-label={t.stats.nextMonth}
            disabled={month >= today.slice(0, 7)}
            onClick={() => go(1)}
          >
            <WriteIcon name="chevron" />
          </button>
        </div>
      </SectionHeading>

      <div className="stats-modes" role="group" aria-label={t.stats.period}>
        {PERIOD_MODES.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={name === mode}
            onClick={() => onChange(chooseMode(period, name, today))}
          >
            {t.stats.periods[name]}
          </button>
        ))}
      </div>
      {mode === 'range' && (
        <p className="stats-note" role="status">
          {period.open ? t.stats.rangeEnd : t.stats.rangeHint}
        </p>
      )}

      <div className="stats-days" data-mode={mode}>
        {WEEK.map((day) => (
          <span key={day} aria-hidden="true">
            {formatWeekday(day)}
          </span>
        ))}
        {dates.map((day, i) => {
          const list = days.get(day);
          return (
            <button
              key={day}
              type="button"
              style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
              data-level={dayLevel(list)}
              aria-pressed={inPeriod(period, day)}
              aria-current={day === today ? 'date' : undefined}
              aria-label={t.stats.dayLabel(
                formatDate(dayTime(day)),
                list?.length ?? 0,
              )}
              disabled={day > today}
              onClick={() => onChange(chooseDay(period, day))}
            >
              {i + 1}
            </button>
          );
        })}
      </div>

      <div className="stats-legend" aria-hidden="true">
        {t.stats.less}
        {[0, 1, 2, 3, 4].map((level) => (
          <span key={level} data-level={level} />
        ))}
        {t.stats.more}
      </div>
    </section>
  );
}
