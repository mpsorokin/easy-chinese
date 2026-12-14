import { Link } from 'react-router';
import { HSK_LEVELS } from '@/entities/hanzi/index.ts';
import { useProgress } from '@/entities/practice/index.ts';
import { lessonsDone } from '@/entities/course/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import { levelLessonsPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import LevelSummary from '@/pages/hsk-level/ui/LevelSummary.tsx';
import '@/pages/hsk-level/ui/level.css';

export default function LevelsPage() {
  const { progress } = useProgress();
  const upcoming = HSK_LEVELS.filter((level) => !level.data);
  return (
    <main className="app page-frame hsk-level">
      <PageToolbar back={{ to: '/', icon: 'chevron', children: t.homeLabel }} />
      <h1 className="levels-heading">{t.hsk}</h1>
      {HSK_LEVELS.map(
        ({ id, data }) =>
          data && (
            <Link key={id} className="levels-link" to={levelLessonsPath(id)}>
              <LevelSummary level={data} done={lessonsDone(data, progress)} />
              <span>
                {t.viewCourse} <WriteIcon name="arrow" />
              </span>
            </Link>
          ),
      )}
      {upcoming.length > 0 && (
        <section className="levels-upcoming">
          <h2>{t.otherLevels}</h2>
          <ul>
            {upcoming.map(({ id, chars, words }) => (
              <li key={id}>
                <WriteIcon name="lock" />
                <b>{t.levelTitle(id)}</b>
                <span>{t.levelMeta(chars, words)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
