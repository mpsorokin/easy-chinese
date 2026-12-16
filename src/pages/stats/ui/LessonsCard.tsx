import { Link } from 'react-router';
import { RADICALS, radicalKey } from '@/entities/radical/index.ts';
import { readingStories } from '@/entities/story/index.ts';
import type { Progress } from '@/entities/practice/index.ts';
import { useClassJourney } from '@/features/journey/index.ts';
import { SectionHeading, Stat } from '@/widgets/stats/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { classesPath } from '@/shared/config/index.ts';
import { Meter, WriteIcon } from '@/shared/ui/index.ts';

// Steps done in each class lesson, with its mistakes to review; radicals and stories tried.
export default function LessonsCard({ progress }: { progress: Progress }) {
  const journey = useClassJourney(progress);
  const radicals = RADICALS.filter(
    (r) => progress.lessons[radicalKey(r.id)],
  ).length;
  const storyPractice = Object.keys(progress.storyPractice ?? {});
  const stories = readingStories.filter(({ id }) =>
    storyPractice.some((key) => key.startsWith(`${id}:`)),
  ).length;
  return (
    <section
      className="study-card stats-card stats-lessons"
      aria-labelledby="stats-lessons"
    >
      <SectionHeading
        id="stats-lessons"
        icon="graduation-cap"
        title={t.stats.lessons}
        action={{
          to: classesPath,
          label: t.stats.lessonsDone(journey.done, journey.total),
        }}
      />
      <ul className="stats-meters stats-lesson-rows" role="list">
        {journey.regions.map(({ lesson, steps, done, pending, reviewHref }) => (
          <li key={lesson.id}>
            <span className="stats-meter-label">
              <span className="stats-lesson-number">{lesson.id}</span>
              <span className="stats-lesson-title">
                <span lang="zh-Hans">{lesson.hanzi}</span>
                <small>{lesson.title}</small>
              </span>
            </span>
            <span className="stats-meter-progress">
              <span>
                {pending > 0 && (
                  <Link className="stats-badge" to={reviewHref}>
                    {t.stats.lessonPending(pending)}
                  </Link>
                )}
                {t.stats.coverageValue(done, steps.length)}
              </span>
              <Meter value={done} max={steps.length} />
            </span>
            <b>
              {steps.length > 0 && done === steps.length ? (
                <span title={t.stats.lessonComplete}>
                  <WriteIcon name="circle-check" />
                  <span className="visually-hidden">
                    {t.stats.lessonComplete}
                  </span>
                </span>
              ) : (
                `${steps.length ? Math.round((done / steps.length) * 100) : 0}%`
              )}
            </b>
          </li>
        ))}
      </ul>
      <dl className="stats-tiles stats-counts stats-extras">
        <Stat
          icon="character"
          tone="slate"
          label={t.stats.radicals}
          value={t.stats.triedValue(radicals, RADICALS.length)}
        />
        <Stat
          icon="book"
          tone="slate"
          label={t.stats.stories}
          value={t.stats.triedValue(stories, readingStories.length)}
        />
      </dl>
    </section>
  );
}
