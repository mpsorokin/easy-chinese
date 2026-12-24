import { Link } from 'react-router';
import { HSK1_LEVEL } from '@/entities/hanzi/index.ts';
import {
  dayKey,
  mistakesByArea,
  type Progress,
} from '@/entities/practice/index.ts';
import {
  nextReview,
  REVIEW_MAX,
  reviewItems,
} from '@/features/journey/index.ts';
import { dayTime } from '@/pages/stats/model/period.ts';
import { SectionHeading } from '@/pages/stats/ui/StatsParts.tsx';
import {
  checksPath,
  classesPath,
  grammarPath,
  journeyReviewPath,
  radicalsPath,
  readingPath,
} from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { formatDay } from '@/shared/lib/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';

const areaPaths = {
  class: classesPath,
  story: readingPath,
  radical: radicalsPath,
  grammar: grammarPath,
  check: checksPath,
} as const;

// The day of the next review as the learner would say it.
function dayName(day: string, now: number) {
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (day === dayKey(now)) return t.stats.laterToday;
  if (day === dayKey(tomorrow.getTime())) return t.stats.tomorrow;
  return t.stats.onDay(formatDay(dayTime(day)));
}

// What waits: the items due for review, or when the next ones are, and the mistakes still to
// work through.
export default function ReviewCard({
  progress,
  now,
}: {
  progress: Progress;
  now: number;
}) {
  // The same items the review asks about, so "Review now" always has a question.
  const due = reviewItems(progress, now).length;
  const next = due ? undefined : nextReview(progress, now);
  const mistakes = mistakesByArea(progress.mistakes);
  return (
    <section
      className="study-card stats-card stats-review"
      aria-labelledby="stats-review"
    >
      <SectionHeading id="stats-review" icon="restart" title={t.stats.review} />
      <p>{due ? t.stats.reviewCount(due) : t.stats.reviewEmpty}</p>
      {next && (
        <p className="stats-note">
          {t.stats.reviewNext(next.count, dayName(next.day, now))}
        </p>
      )}
      {due > REVIEW_MAX && (
        <p className="stats-note">{t.stats.reviewRound(REVIEW_MAX)}</p>
      )}
      {due > 0 && (
        <Link
          className="accent-pill stats-review-start"
          to={journeyReviewPath(HSK1_LEVEL.id)}
        >
          {t.stats.reviewStart}
          <WriteIcon name="arrow" />
        </Link>
      )}
      <h3>{t.stats.openMistakes}</h3>
      {mistakes.length ? (
        <ul className="stats-areas" role="list">
          {mistakes.map(({ area, count }) => (
            <li key={area}>
              <Link to={areaPaths[area]}>
                {t.stats.mistakeAreas[area]}
                <b>{count}</b>
                <WriteIcon name="chevron" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="stats-note">{t.stats.mistakesEmpty}</p>
      )}
    </section>
  );
}
