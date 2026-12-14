import { useState } from 'react';
import { Link } from 'react-router';
import { latestClassLesson } from '@/entities/class-catalog/index.ts';
import { lessonsDone } from '@/entities/course/index.ts';
import { HSK1_LEVEL } from '@/entities/hanzi/index.ts';
import {
  currentStreak,
  DAILY_GOAL,
  todayXp,
  useProgress,
} from '@/entities/practice/index.ts';
import { InstallCard } from '@/features/install-app/index.ts';
import { ThemeControl } from '@/features/toggle-theme/index.ts';
import classesArt from '@/shared/art/home/classes.webp';
import pavilion from '@/shared/art/home/pavilion.webp';
import reading from '@/shared/art/home/reading.webp';
import vocabulary from '@/shared/art/home/vocabulary.webp';
import radicals from '@/shared/art/home/radicals.webp';
import {
  APP_VERSION,
  classesPath,
  classPath,
  hskPath,
  radicalsPath,
  readingPath,
  statsPath,
  vocabularyPath,
} from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import { JourneyCard } from '@/widgets/journey/index.ts';
import '@/pages/home/ui/home.css';

const practice = [
  {
    to: readingPath,
    title: t.reading,
    hint: t.homeReadingHint,
    image: reading,
  },
  {
    to: vocabularyPath,
    title: t.homeVocabulary,
    hint: t.homeVocabularyHint,
    image: vocabulary,
  },
  {
    to: radicalsPath,
    title: t.radicals,
    hint: t.homeRadicalsHint,
    image: radicals,
  },
];

export default function HomePage() {
  const { progress } = useProgress();
  const [now] = useState(() => Date.now());
  const streak = currentStreak(progress.daily, now);
  const xp = todayXp(progress.daily, now);
  const level = HSK1_LEVEL;
  const lesson = latestClassLesson();

  return (
    <main className="app page-frame home">
      <header className="home-head">
        <h1>
          <span className="home-logo" lang="zh-Hans" aria-hidden>
            汉字
          </span>
          {t.appTitle}
        </h1>
        <div className="home-daily">
          <span>
            <WriteIcon name="flame" />
            {t.journey.streakDays(streak)}
          </span>
          <span title={t.journey.xpLabel(xp, DAILY_GOAL)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <circle
                cx="12"
                cy="12"
                r="10"
                pathLength="1"
                strokeDasharray={`${Math.min(xp / DAILY_GOAL, 1)} 1`}
              />
            </svg>
            {t.stats.todayValue(Math.min(xp, DAILY_GOAL), DAILY_GOAL)}
          </span>
        </div>
        <Link
          className="home-stats"
          to={statsPath}
          aria-label={t.homeStats}
          title={t.stats.title}
        >
          <WriteIcon name="chart" />
          <span>{t.homeStats}</span>
        </Link>
        <ThemeControl />
      </header>

      <JourneyCard progress={progress} />

      <div className="home-courses">
        <Link className="home-panel home-course" to={hskPath}>
          <img
            src={pavilion}
            alt=""
            width={350}
            height={350}
            decoding="async"
          />
          <div>
            <b>{t.hsk}</b>
            <span>
              {t.levelTitle(level.id)} ·{' '}
              {t.topicsDone(lessonsDone(level, progress), level.lessons.length)}
            </span>
            <strong>
              {t.allLevels} <WriteIcon name="arrow" />
            </strong>
          </div>
          <WriteIcon name="chevron" />
        </Link>
        <div className="home-panel home-course">
          <img
            src={classesArt}
            alt=""
            width={272}
            height={272}
            decoding="async"
          />
          <div>
            <Link className="home-classes" to={classesPath}>
              {t.myClasses}
            </Link>
            {lesson && (
              <Link className="home-latest" to={classPath(lesson.id)}>
                <span>
                  {t.lessonN(lesson.id)} · {lesson.title}
                </span>
                <strong>
                  {t.openLesson} <WriteIcon name="arrow" />
                </strong>
              </Link>
            )}
          </div>
          <WriteIcon name="chevron" />
        </div>
      </div>

      <section className="home-practice">
        <h2>{t.homePractice}</h2>
        <div>
          {practice.map(({ to, title, hint, image }) => (
            <Link key={to} className="home-panel" to={to}>
              <img
                src={image}
                alt=""
                width={272}
                height={272}
                decoding="async"
                loading="lazy"
              />
              <div>
                <b>{title}</b>
                <span>{hint}</span>
              </div>
              <WriteIcon name="chevron" />
            </Link>
          ))}
        </div>
      </section>
      <InstallCard className="home-panel" />
      <p className="home-version">{t.appVersion(APP_VERSION)}</p>
    </main>
  );
}
