import { useState } from 'react';
import { HSK1_LEVEL } from '@/entities/hanzi/index.ts';
import { vocabulary, useWordStatuses } from '@/entities/vocabulary/index.ts';
import {
  DAILY_GOAL,
  currentStreak,
  todayXp,
  useProgress,
} from '@/entities/practice/index.ts';
import {
  useWordWritingJournals,
  writingSummary,
} from '@/entities/word-writing/index.ts';
import { reviewItems } from '@/features/journey/index.ts';
import { ProgressBackup } from '@/features/progress-backup/index.ts';
import { StudyPageHeader } from '@/widgets/study-header/index.ts';
import {
  activityCalendar,
  activityTotals,
  charStats,
  historyRecords,
  mistakesByFormat,
  practiceAccuracy,
  reviewForecast,
  SectionHeading,
  srsBoxes,
  Stat,
  weeklyXp,
  wordStats,
} from '@/widgets/stats/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { journeyReviewPath, vocabularyPath } from '@/shared/config/index.ts';
import ActivityCard from '@/pages/stats/ui/ActivityCard.tsx';
import CharactersCard from '@/pages/stats/ui/CharactersCard.tsx';
import AccuracyCard from '@/pages/stats/ui/AccuracyCard.tsx';
import CoverageCard from '@/pages/stats/ui/CoverageCard.tsx';
import LessonsCard from '@/pages/stats/ui/LessonsCard.tsx';
import MemoryCard from '@/pages/stats/ui/MemoryCard.tsx';
import TrendCard from '@/pages/stats/ui/TrendCard.tsx';
import '@/pages/stats/ui/stats.css';

const ACTIVITY_WEEKS = [12, 8, 4] as const;
const hsk1Chars = HSK1_LEVEL.chars.map(({ c }) => c);

export default function StatsPage() {
  const { progress } = useProgress();
  const statuses = useWordStatuses();
  const journals = useWordWritingJournals();
  // One "now" per visit, as on the journey map.
  const [now] = useState(() => Date.now());
  const [weeks, setWeeks] = useState<number>(ACTIVITY_WEEKS[0]);

  const streak = currentStreak(progress.daily, now);
  const xp = todayXp(progress.daily, now);
  const calendar = activityCalendar(progress, now, weeks);
  const totals = activityTotals(calendar);
  const words = wordStats(progress, statuses, vocabulary);
  const hsk1 = wordStats(progress, statuses, HSK1_LEVEL.words);
  const chars = charStats(progress, hsk1Chars);
  // The same items the review asks about, so "Review now" always has a question.
  const due = reviewItems(progress, now).length;
  const records = historyRecords(progress, now);
  const writing = writingSummary(
    Object.values(journals).filter((journal) => journal !== undefined),
  );

  return (
    <main className="app page-frame study-page stats-page">
      <StudyPageHeader
        title={t.stats.title}
        description={t.stats.description}
        icon="chart"
        iconStrokeWidth={3.4}
      />

      <dl className="stats-tiles stats-summary">
        <Stat
          icon="flame"
          tone="rose"
          label={t.stats.streak}
          value={t.stats.streakValue(streak)}
        />
        <Stat
          icon="star"
          tone="violet"
          label={t.stats.today}
          value={t.stats.todayValue(xp, DAILY_GOAL)}
          goal={{ value: Math.min(xp, DAILY_GOAL), max: DAILY_GOAL }}
        />
        <Stat
          icon="calendar"
          tone="jade"
          label={t.stats.activeDays}
          value={t.stats.activeDaysValue(totals.activeDays, weeks)}
        />
      </dl>

      <ActivityCard
        calendar={calendar}
        activeDays={totals.activeDays}
        periods={ACTIVITY_WEEKS}
        weeks={weeks}
        onWeeksChange={setWeeks}
        hasHistory={Boolean(progress.history)}
      />

      <TrendCard weeks={weeklyXp(calendar)} records={records} />

      <section
        className="study-card stats-card stats-words"
        aria-labelledby="stats-words"
      >
        <SectionHeading
          id="stats-words"
          icon="book"
          title={t.stats.words}
          action={{ to: vocabularyPath, label: t.stats.wordDetails }}
        />
        <dl className="stats-tiles stats-counts">
          <Stat
            icon="circle-check"
            tone="jade"
            label={t.stats.wordsKnown}
            value={words.known}
          />
          <Stat
            icon="graduation-cap"
            tone="violet"
            label={t.stats.wordsLearning}
            value={words.learning}
          />
          <Stat
            icon="sparkles"
            tone="gold"
            label={t.stats.wordsNew}
            value={words.fresh}
          />
          <Stat
            icon="pencil"
            tone="rose"
            label={t.stats.wordsWritten}
            value={words.written}
            hint={t.stats.wordsWrittenHint}
          />
          <Stat
            icon="layers"
            tone="slate"
            label={t.stats.wordsRemembered}
            value={words.remembered}
            hint={t.stats.wordsRememberedHint}
          />
        </dl>
      </section>

      <MemoryCard
        boxes={srsBoxes(progress)}
        forecast={reviewForecast(progress, now)}
      />

      <section
        className="study-card stats-card stats-writing"
        aria-labelledby="stats-word-writing"
      >
        <SectionHeading
          id="stats-word-writing"
          icon="brush"
          title={t.quizWriteWord}
          action={{ to: vocabularyPath, label: t.stats.viewPractice }}
        />
        <dl className="stats-tiles stats-counts">
          <Stat
            icon="circle-check"
            tone="jade"
            label={t.wordWritingKnown}
            value={writing.known}
          />
          <Stat
            icon="book"
            tone="violet"
            label={t.wordWritingLearned}
            value={writing.learned}
          />
          <Stat
            icon="trophy"
            tone="gold"
            label={t.wordWritingCompleted}
            value={writing.completed}
          />
        </dl>
      </section>

      <AccuracyCard
        accuracy={practiceAccuracy(progress)}
        mistakes={mistakesByFormat(progress)}
      />

      <CoverageCard words={hsk1} chars={chars} />

      <LessonsCard progress={progress} />

      <CharactersCard progress={progress} chars={chars} />

      <section
        className="study-card stats-card stats-review"
        aria-labelledby="stats-review"
      >
        <SectionHeading
          id="stats-review"
          icon="hourglass"
          title={t.stats.review}
          action={{
            to: journeyReviewPath(HSK1_LEVEL.id),
            label: due ? t.stats.reviewStart : t.stats.reviewOpen,
          }}
        />
        <p className="stats-empty">
          {due ? t.stats.reviewCount(due) : t.stats.reviewEmpty}
        </p>
      </section>

      <section className="study-card stats-card" aria-labelledby="stats-backup">
        <SectionHeading
          id="stats-backup"
          icon="download"
          title={t.backup.title}
        />
        <ProgressBackup />
      </section>
    </main>
  );
}
