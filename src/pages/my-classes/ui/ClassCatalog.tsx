import { Fragment, useEffect } from 'react';
import {
  Link,
  NavigationType,
  useLocation,
  useNavigationType,
} from 'react-router';
import {
  classLessons,
  type ClassLesson,
} from '@/entities/class-lesson/index.ts';
import {
  classCardId,
  classJourneyPath,
  classPath,
  classesScrollLesson,
} from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import { classCatalogCopy } from '@/entities/class-catalog/index.ts';
import { ProgressBackup } from '@/features/progress-backup/index.ts';
import { useProgress, type MedalProgress } from '@/entities/practice/index.ts';
import { useClassJourney } from '@/features/journey/index.ts';
import { LessonProgress, MedalRules } from '@/widgets/medals/index.ts';
import { BossCard } from './BossView.tsx';
import ClassCover from './ClassCover.tsx';
import ClassHskCoverage from './ClassHskCoverage.tsx';

function ClassCatalogCard({
  lesson,
  progress,
}: {
  lesson: ClassLesson;
  progress?: MedalProgress; // none for a lesson without exercises
}) {
  const titleId = `class-title-${lesson.id}`;
  const linkId = `class-open-${lesson.id}`;
  const progressId = `class-progress-${lesson.id}`;
  const copy = classCatalogCopy[lesson.id];
  const label = t.lessonN(lesson.id);
  const title = copy?.title ?? (lesson.chineseTitle ? undefined : label);

  return (
    <Link
      id={classCardId(lesson.id)}
      className="class-card"
      to={classPath(lesson.id)}
      aria-labelledby={`${linkId} ${titleId}`}
      aria-describedby={progress && progressId}
    >
      <span className="visually-hidden" id={linkId}>
        {t.classOpenLesson}
      </span>
      <div className="class-card-scene">
        <ClassCover lesson={lesson} lazy />
      </div>
      <div className="class-card-heading">
        <p className="class-label">
          {label}
          <span lang="zh-Hans">{lesson.hanzi}</span>
        </p>
        <h2 id={titleId}>
          {lesson.chineseTitle && (
            <span className="class-topic" lang="zh-Hans">
              {lesson.chineseTitle}
            </span>
          )}
          {title && <span>{title}</span>}
        </h2>
      </div>
      {copy && (
        <div className="class-card-summary">
          <p lang="en">{copy.summary.en}</p>
          <p lang="zh-Hans">{copy.summary.zh}</p>
        </div>
      )}
      {progress && <LessonProgress id={progressId} progress={progress} />}
      <span className="class-card-arrow">
        <WriteIcon name="chevron" />
      </span>
    </Link>
  );
}

// A link from the home page names a lesson: the list opens scrolled to its card. Back and
// forward keep the scroll position the router restores instead.
function useScrollToLesson() {
  const lesson = classesScrollLesson(useLocation().state);
  const navigation = useNavigationType();
  useEffect(() => {
    if (lesson === undefined || navigation === NavigationType.Pop) return;
    document
      .getElementById(classCardId(lesson))
      ?.scrollIntoView({ block: 'center' });
  }, [lesson, navigation]);
}

export default function ClassCatalog() {
  useScrollToLesson();
  const { progress } = useProgress();
  const { regions, bosses } = useClassJourney(progress);
  return (
    <>
      <header className="classes-banner">
        <h1>{t.myClasses}</h1>
        <p>{t.myClassesDescription}</p>
        <Link className="class-journey-entry" to={classJourneyPath}>
          <WriteIcon name="layers" /> {t.journey.viewJourney}{' '}
          <WriteIcon name="arrow" />
        </Link>
        <MedalRules />
        <div className="class-backup">
          <ProgressBackup />
          <ClassHskCoverage />
        </div>
      </header>
      {classLessons.length ? (
        <ul className="class-list" role="list">
          {classLessons.map((lesson) => (
            <Fragment key={lesson.id}>
              <li>
                <ClassCatalogCard
                  lesson={lesson}
                  progress={regions.find((r) => r.lesson.id === lesson.id)}
                />
              </li>
              {bosses
                .filter(({ boss }) => boss.lastLesson === lesson.id)
                .map(({ boss, ...progress }) => (
                  <li key={boss.id}>
                    <BossCard boss={boss} progress={progress} />
                  </li>
                ))}
            </Fragment>
          ))}
        </ul>
      ) : (
        <p>{t.noClasses}</p>
      )}
    </>
  );
}
