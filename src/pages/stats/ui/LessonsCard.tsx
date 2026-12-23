import { Link } from 'react-router';
import { RADICALS, radicalKey } from '@/entities/radical/index.ts';
import { readingStories } from '@/entities/story/index.ts';
import type { Progress } from '@/entities/practice/index.ts';
import { useClassJourney } from '@/features/journey/index.ts';
import { SectionHeading, Stat } from '@/pages/stats/ui/StatsParts.tsx';
import { t } from '@/shared/i18n/index.ts';
import { classesPath, classPath } from '@/shared/config/index.ts';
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
      >
        <Link className="stats-link" to={classesPath}>
          {t.stats.lessonsDone(journey.done, journey.total)}
          <WriteIcon name="chevron" />
        </Link>
      </SectionHeading>
      <ul role="list">
        {journey.regions.map(({ lesson, total, done, pending, reviewHref }) => (
          <li key={lesson.id}>
            <Link className="stats-lesson" to={classPath(lesson.id)}>
              <b>{t.lessonN(lesson.id)}</b>
              <span lang="zh-Hans">{lesson.hanzi}</span>
            </Link>
            {pending > 0 && (
              <Link className="stats-badge" to={reviewHref}>
                {t.stats.lessonPending(pending)}
              </Link>
            )}
            <span className="stats-lesson-done">
              {total > 0 && done === total ? (
                <span title={t.stats.lessonComplete}>
                  <WriteIcon name="circle-check" />
                  <span className="visually-hidden">
                    {t.stats.lessonComplete}
                  </span>
                </span>
              ) : (
                t.stats.coverageValue(done, total)
              )}
            </span>
            <Meter value={done} max={total} />
          </li>
        ))}
      </ul>
      <dl className="stats-figures">
        <Stat
          label={t.stats.radicals}
          value={t.stats.coverageValue(radicals, RADICALS.length)}
        />
        <Stat
          label={t.stats.stories}
          value={t.stats.coverageValue(stories, readingStories.length)}
        />
      </dl>
    </section>
  );
}
