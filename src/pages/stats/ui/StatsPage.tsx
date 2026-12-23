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
import { inPeriod, startPeriod } from '@/pages/stats/model/period.ts';
import ActivityCalendar from '@/pages/stats/ui/ActivityCalendar.tsx';
import LessonsCard from '@/pages/stats/ui/LessonsCard.tsx';
import PeriodCard from '@/pages/stats/ui/PeriodCard.tsx';
import ReviewCard from '@/pages/stats/ui/ReviewCard.tsx';
import { Stat } from '@/pages/stats/ui/StatsParts.tsx';
import '@/pages/stats/ui/stats.css';

// What was practised: a calendar to choose a period in, the activities of that period (to
// look through, print or delete), what waits for review and how far the lessons have come.
export default function StatsPage() {
  const { progress } = useProgress();
  // One "now" per visit, as on the journey map.
  const [now] = useState(() => Date.now());
  const today = dayKey(now);
  const [period, setPeriod] = useState(() => startPeriod(today));

  const activities = activitiesOf(progress);
  const days = byDay(activities);

  return (
    <main className="app page-frame study-page stats-page">
      <StudyPageHeader
        title={t.stats.title}
        description={t.stats.description}
        icon="chart"
        iconStrokeWidth={3.4}
      />

      <dl className="stats-figures stats-streak">
        <Stat
          label={t.stats.streak}
          value={t.stats.streakValue(currentStreak(progress.daily, now))}
        />
        <Stat
          label={t.stats.bestStreak}
          value={t.stats.streakValue(bestStreak(progress))}
        />
        <Stat label={t.stats.activeDays} value={days.size} />
      </dl>

      <div className="stats-columns">
        <div>
          <ActivityCalendar
            days={days}
            period={period}
            today={today}
            onChange={setPeriod}
          />
          <PeriodCard
            // Another period starts again from its latest activities.
            key={`${period.from}:${period.to}`}
            progress={progress}
            period={period}
            activities={activities.filter(({ day }) => inPeriod(period, day))}
          />
        </div>
        <div>
          <ReviewCard progress={progress} now={now} />
          <LessonsCard progress={progress} />
        </div>
      </div>
    </main>
  );
}
