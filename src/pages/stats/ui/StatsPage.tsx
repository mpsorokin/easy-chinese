import { useState } from 'react';
import {
  activitiesOf,
  dayKey,
  currentStreak,
  useProgress,
} from '@/entities/practice/index.ts';
import { StudyPageHeader } from '@/widgets/study-header/index.ts';
import { bestStreak } from '@/widgets/stats/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { byDay } from '@/pages/stats/model/activityLog.ts';
import { inPeriod, periodLabel } from '@/pages/stats/model/period.ts';
import { useStatsView } from '@/pages/stats/model/useStatsView.ts';
import ActivityCalendar from '@/pages/stats/ui/ActivityCalendar.tsx';
import LessonsCard from '@/pages/stats/ui/LessonsCard.tsx';
import PeriodCard from '@/pages/stats/ui/PeriodCard.tsx';
import ReviewCard from '@/pages/stats/ui/ReviewCard.tsx';
import SkillsCard from '@/pages/stats/ui/SkillsCard.tsx';
import { Stat } from '@/pages/stats/ui/StatsParts.tsx';
import '@/pages/stats/ui/stats.css';

// What waits for review, what was practised (a calendar to choose a period in, its skills and
// its activities, to look through, print or delete), and how far the lessons have come.
export default function StatsPage() {
  const { progress } = useProgress();
  // One "now" per visit, as on the journey map.
  const [now] = useState(() => Date.now());
  const today = dayKey(now);
  const { view, setPeriod, showMore, toggleDay } = useStatsView(today);
  const { period } = view;

  const activities = activitiesOf(progress);
  const days = byDay(activities);
  const chosen = activities.filter(({ day }) => inPeriod(period, day));
  const streak = currentStreak(progress.daily, now);

  return (
    <main className="app page-frame study-page stats-page">
      <StudyPageHeader
        title={t.stats.title}
        description={t.stats.description}
        icon="chart"
        iconStrokeWidth={3.4}
      />

      <dl className="stats-figures stats-streak">
        <Stat label={t.stats.streak} value={t.stats.streakValue(streak)} />
        <Stat
          label={t.stats.bestStreak}
          value={t.stats.streakValue(bestStreak(progress))}
        />
        <Stat label={t.stats.activeDays} value={days.size} />
      </dl>
      {streak > 0 && progress.daily?.day !== today && (
        <p className="stats-note stats-keep">{t.stats.keepStreak(streak)}</p>
      )}

      {/* In the order of a phone; a wide screen puts the review and the lessons on the right. */}
      <div className="stats-columns">
        <ReviewCard progress={progress} now={now} />
        <div>
          <ActivityCalendar
            days={days}
            period={period}
            today={today}
            onChange={setPeriod}
          />
          <SkillsCard
            progress={progress}
            activities={chosen}
            period={periodLabel(period)}
          />
          <PeriodCard
            // Another period is not being edited.
            key={`${period.from}:${period.to}`}
            progress={progress}
            view={view}
            today={today}
            activities={chosen}
            onShowMore={showMore}
            onToggleDay={toggleDay}
          />
        </div>
        <LessonsCard progress={progress} />
      </div>
    </main>
  );
}
