import { useEffect } from 'react';
import { Link, Navigate } from 'react-router';
import { lessonStore } from '@/entities/course/index.ts';
import { lessonChars, lessonWords } from '@/entities/hanzi/index.ts';
import { availableExercises } from '@/entities/exercise/index.ts';
import { exerciseSummary, lessonKey } from '@/entities/practice/index.ts';
import { useProgress } from '@/entities/practice/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { Meter, SpeakButton, WriteIcon } from '@/shared/ui/index.ts';
import { LessonCharCard, LessonToolbar } from '@/widgets/lesson-cards/index.ts';
import { ExerciseGrid, lessonTiles } from '@/widgets/exercise-grid/index.ts';
import { copybookStart, useTopicParams } from '@/entities/course/index.ts';
import {
  exercisePath,
  lessonPath,
  levelPath,
  topicWritePath,
} from '@/shared/config/index.ts';
import '@/shared/ui/page.css';

// One lesson: its characters and words, and the four exercises with their best results.
export default function LessonPage() {
  const { level, idx, lesson } = useTopicParams();
  const { progress, best } = useProgress();

  const key = level && lesson ? lessonKey(level.id, lesson.id) : '';
  useEffect(() => {
    if (key) lessonStore.set('lastLesson', key);
  }, [key]);

  if (!level) return <Navigate to="/" replace />;
  if (!lesson) return <Navigate to={levelPath(level.id)} replace />;

  const chars = lessonChars(level, idx);
  const words = lessonWords(level, idx);
  const exercises = availableExercises({
    hasWords: words.length > 0,
    hasMultiWords: words.some((w) => [...w.w].length > 1),
  });
  const { results, done, total, written } = exerciseSummary(
    progress,
    key,
    lesson.chars,
    exercises,
  );
  const prev = level.lessons[idx - 1];
  const next = level.lessons[idx + 1];

  return (
    <main className="app page-frame lesson-page">
      <header className="lesson-head">
        <LessonToolbar to={levelPath(level.id)}>
          {t.levelTitle(level.id)}
        </LessonToolbar>
        <p className="lesson-kicker">{t.lessonN(lesson.id)}</p>
        <h1>{lesson.title}</h1>
        <div className="lesson-overview">
          <span className="lesson-counts">
            <WriteIcon name="book" className="lesson-icon" />
            {t.levelMeta(chars.length, words.length)}
          </span>
          <div className="lesson-summary-progress">
            <span>{t.lessonProgressLabel}</span>
            <Meter value={done} max={total} />
            <span>{t.exercisesDone(done, total)}</span>
          </div>
        </div>
      </header>

      <section className="lesson-section">
        <h2>{t.lessonChars(chars.length)}</h2>
        <div className="lesson-grid">
          {chars.map((e) => (
            <LessonCharCard key={e.c} entry={e} best={best[e.c]}>
              <SpeakButton className="lesson-speak" text={e.c} />
            </LessonCharCard>
          ))}
        </div>
      </section>

      <section className="lesson-section lesson-vocabulary">
        <h2>{t.lessonWords(words.length)}</h2>
        {words.length ? (
          <ul className="lesson-words">
            {words.map((w) => (
              <li key={w.w}>
                <span className="lesson-word" lang="zh-Hans">
                  {w.w}
                </span>
                <span className="lesson-py" lang="zh-Latn">
                  {w.py}
                </span>
                <span className="lesson-en">{w.en}</span>
                <SpeakButton className="lesson-speak" text={w.w} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="lesson-empty">{t.noWords}</p>
        )}
      </section>

      <section className="lesson-section">
        <h2>{t.exercisesLabel}</h2>
        <ExerciseGrid
          columns={exercises.length}
          tiles={lessonTiles({
            exercises,
            results,
            written,
            totalChars: lesson.chars.length,
            // The topic's copybook starts at the first character not written yet.
            writeStart: copybookStart(progress, lesson.chars),
            path: (ex) =>
              ex === 'write'
                ? topicWritePath(level.id, lesson.id)
                : exercisePath(level.id, lesson.id, ex),
          })}
        />
      </section>

      <nav className="lesson-nav">
        {prev ? (
          <Link className="btn" to={lessonPath(level.id, prev.id)}>
            <WriteIcon name="chevron" className="lesson-icon previous" />
            {t.prev}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link className="btn lesson-next" to={lessonPath(level.id, next.id)}>
            {t.next}
            <WriteIcon name="chevron" className="lesson-icon" />
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </main>
  );
}
