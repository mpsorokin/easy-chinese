import { DAILY_GOAL } from '@/entities/practice/index.ts';
import {
  SectionHeading,
  Stat,
  type historyRecords,
  type weeklyXp,
} from '@/widgets/stats/index.ts';
import { t } from '@/shared/i18n/index.ts';

// XP per week over the chosen period, with the best streak and this week against the last.
export default function TrendCard({
  weeks,
  records,
}: {
  weeks: ReturnType<typeof weeklyXp>;
  records: ReturnType<typeof historyRecords>;
}) {
  const top = Math.max(...weeks.map((w) => w.xp), 0);
  const { thisWeekXp, lastWeekXp } = records;
  return (
    <section
      className="study-card stats-card stats-trend"
      aria-labelledby="stats-trend"
    >
      <SectionHeading id="stats-trend" icon="chart" title={t.stats.trend} />
      <dl className="stats-tiles stats-counts">
        <Stat
          icon="flame"
          tone="rose"
          label={t.stats.bestStreak}
          value={t.stats.streakValue(records.bestStreak)}
        />
        <Stat
          icon="trophy"
          tone="gold"
          label={t.stats.goalDays}
          value={records.goalDays}
          hint={t.stats.goalDaysHint(DAILY_GOAL)}
        />
        <Stat
          icon="star"
          tone="violet"
          label={t.stats.thisWeek}
          value={t.stats.thisWeekValue(thisWeekXp)}
          hint={t.stats.weekChange(thisWeekXp, lastWeekXp)}
        />
      </dl>
      {top ? (
        <ol
          className="stats-bars"
          role="list"
          aria-label={t.stats.trendLabel(weeks.length)}
        >
          {weeks.map(({ start, xp }, i) => (
            <li
              key={start}
              title={t.stats.weekTitle(start, xp)}
              aria-label={t.stats.weekTitle(start, xp)}
              data-current={i === weeks.length - 1 || undefined}
            >
              <span style={{ blockSize: `${(xp / top) * 100}%` }} />
            </li>
          ))}
        </ol>
      ) : (
        <p className="stats-empty">{t.stats.trendEmpty}</p>
      )}
      {top > 0 && (
        <p className="stats-empty">
          {t.stats.weekChange(thisWeekXp, lastWeekXp)}
        </p>
      )}
    </section>
  );
}
