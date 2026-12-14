import { Link, Navigate } from 'react-router';
import { isExerciseReady } from '@/entities/course/index.ts';
import { lessonOverview } from '@/pages/course-lesson/model/lessonOverview.ts';
import { storiesForLesson, storyPath } from '@/entities/story/index.ts';
import {
  courseLessonKey,
  journeyKey,
  lessonResults,
} from '@/entities/practice/index.ts';
import { useSavedStoryStep } from '@/entities/practice/index.ts';
import { useProgress } from '@/entities/practice/index.ts';
import {
  COURSE_LEVEL,
  courseExercisePath,
  courseQuizPath,
  courseRunPath,
  courseWritePath,
  levelLessonsPath,
} from '@/shared/config/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import { CourseCardArt } from '@/widgets/lesson-cards/index.ts';
import { ExerciseGrid, lessonTiles } from '@/widgets/exercise-grid/index.ts';
import { copybookStart, useCourseParams } from '@/entities/course/index.ts';
import { t } from '@/shared/i18n/index.ts';
import {
  courseExerciseArt,
  coursePracticeArt,
} from '@/entities/course/index.ts';
import '@/pages/course-lesson/ui/courseLesson.css';

export default function CourseLessonPage() {
  const { level, lesson } = useCourseParams();
  const { progress } = useProgress();
  // The dialogues left mid-way (here or on the journey map) resume at the step reached.
  const storedStep = useSavedStoryStep(
    level && lesson ? journeyKey(level.id, lesson.id, 'story') : '',
  );
  if (!level) return <Navigate to="/" replace />;
  if (!lesson) return <Navigate to={levelLessonsPath(level.id)} replace />;

  const { parts, total, available, steps, savedStep } = lessonOverview(
    lesson,
    storedStep,
  );
  const levelTitle = t.levelTitle(level.id);
  const stories = level.id === COURSE_LEVEL ? storiesForLesson(lesson.id) : [];

  return (
    <main className="page-frame course-lesson">
      <header className="course-lesson-header">
        <PageToolbar
          back={{
            to: levelLessonsPath(level.id),
            icon: 'chevron',
            className: 'course-lesson-back',
            children: levelTitle,
          }}
        />
        <div className="course-lesson-hero">
          <h1>{t.lessonN(lesson.id)}</h1>
          {parts.length > 0 && (
            <a className="course-lesson-jump" href="#course-practice">
              {t.exercisesLabel}
              <WriteIcon name="chevron" />
            </a>
          )}
        </div>
      </header>

      {available > 0 && (
        <div className="course-lesson-start">
          <Link
            className="course-lesson-start-button"
            to={courseRunPath(level.id, lesson.id, savedStep ?? 1)}
          >
            {savedStep ? t.continueLesson(savedStep, steps) : t.startLesson}
          </Link>
        </div>
      )}

      <section aria-labelledby="course-exercises-title">
        <div className="course-lesson-section-heading">
          <h2
            className="course-lesson-section-title"
            id="course-exercises-title"
          >
            {t.studyLabel}
          </h2>
          <span>{t.courseExercisesAvailable(available, total)}</span>
        </div>
        <ol className="course-lesson-exercises" role="list">
          {lesson.exercises.map((exercise) => {
            const ready = isExerciseReady(lesson, exercise);
            const art = courseExerciseArt(lesson.id, exercise);
            const cardClass = ready
              ? 'course-lesson-card is-ready'
              : 'course-lesson-card';
            const content = (
              <>
                <CourseCardArt key={art} src={art} />
                <span className="course-lesson-tile" aria-hidden="true">
                  <WriteIcon name={exercise === 'words' ? 'book' : 'volume'} />
                </span>
                <span className="course-lesson-copy">
                  <span className="course-lesson-card-title">
                    {t.courseExercises(exercise)}
                  </span>
                  <span className="course-lesson-description">
                    {lesson.descriptions?.[exercise] ??
                      t.courseExerciseDescriptions[exercise]}
                  </span>
                </span>
              </>
            );

            return (
              <li key={exercise} data-exercise={exercise}>
                {ready ? (
                  <Link
                    className={cardClass}
                    to={courseExercisePath(level.id, lesson.id, exercise)}
                  >
                    {content}
                    <span className="course-lesson-arrow" aria-hidden="true">
                      <WriteIcon name="chevron" />
                    </span>
                  </Link>
                ) : (
                  <div className={cardClass} aria-disabled="true">
                    {content}
                    <span className="course-lesson-soon">
                      <WriteIcon name="lock" />
                      {t.soon}
                    </span>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      {stories.length > 0 && (
        <section aria-labelledby="course-reading-title">
          <div className="course-lesson-section-heading">
            <h2
              className="course-lesson-section-title"
              id="course-reading-title"
            >
              {t.relatedStories}
            </h2>
          </div>
          <ul className="course-lesson-exercises" role="list">
            {stories.map((story) => (
              <li key={story.id}>
                <Link
                  className="course-lesson-card is-ready"
                  to={storyPath(story, lesson.id)}
                >
                  <span className="course-lesson-tile" aria-hidden="true">
                    <WriteIcon name="book" />
                  </span>
                  <span className="course-lesson-copy">
                    <span className="course-lesson-card-title" lang="zh-Hans">
                      {story.titleZh}
                    </span>
                    <span className="course-lesson-description">
                      {story.titleEn}
                    </span>
                  </span>
                  <span className="course-lesson-arrow" aria-hidden="true">
                    <WriteIcon name="chevron" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {parts.length > 0 && (
        <div id="course-practice" tabIndex={-1}>
          {parts.map(({ part, chars, exercises }) => {
            return (
              <section className="lesson-section" key={part}>
                <h2>
                  {parts.length > 1 ? t.partN(part) : t.exercisesLabel}
                  <span className="course-part-chars" lang="zh">
                    {chars.join('')}
                  </span>
                </h2>
                <ExerciseGrid
                  columns={exercises.length}
                  tiles={lessonTiles({
                    exercises,
                    results: lessonResults(
                      progress,
                      courseLessonKey(level.id, lesson.id, part),
                      chars,
                    ),
                    written: chars.filter((c) => progress.chars[c]).length,
                    totalChars: chars.length,
                    // Each part's copybook has its own link; it opens at the
                    // first character not written yet.
                    writeStart: copybookStart(progress, chars),
                    path: (ex) =>
                      ex === 'write'
                        ? courseWritePath(level.id, lesson.id, part)
                        : courseQuizPath(level.id, lesson.id, part, ex),
                    art: (ex) => (
                      <CourseCardArt
                        key={coursePracticeArt[ex]}
                        src={coursePracticeArt[ex]}
                      />
                    ),
                  })}
                />
              </section>
            );
          })}
        </div>
      )}
    </main>
  );
}
