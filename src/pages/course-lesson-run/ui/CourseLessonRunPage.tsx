import { Suspense, use, useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router';
import { loadDialogues, storySteps } from '@/entities/course/index.ts';
import { t } from '@/shared/i18n/index.ts';
import {
  courseLessonPath,
  courseRunPath,
  FROM_JOURNEY,
  fromJourney,
  journeyPath,
} from '@/shared/config/index.ts';
import { useCourseParams } from '@/entities/course/index.ts';
import { journeyKey } from '@/entities/practice/index.ts';
import {
  clearStory,
  saveStory,
  saveStoryRead,
} from '@/entities/practice/index.ts';
import {
  DialogueReader,
  type ReaderView,
} from '@/widgets/dialogue-reader/index.ts';

// "Start lesson": every dialogue exercise of the lesson (not the word list) in a row, one
// per page with a progress bar; each step has its own link
// ('/hsk/<level>/lessons/<n>/play/<step>').
// The dialogues come in their own chunk (loadDialogues).
export default function CourseLessonRunPage() {
  return (
    <Suspense fallback={null}>
      <CourseLessonRun />
    </Suspense>
  );
}

function CourseLessonRun() {
  const { level, lesson } = useCourseParams();
  const step = Number(useParams().step);
  const { search } = useLocation();
  const toMap = fromJourney(search);
  // Pinyin and English start hidden; the choices carry over to the next steps.
  const [view, setView] = useState<ReaderView>({
    pinyin: false,
    english: false,
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  const steps = lesson ? storySteps(lesson) : [];
  const current = steps[step - 1];
  const dialogues = lesson ? use(loadDialogues(lesson.id)) : {};
  const lines = current && dialogues[current];
  const storyKey =
    level && lesson ? journeyKey(level.id, lesson.id, 'story') : undefined;
  const total = steps.length;

  // The step reached is kept, so the journey map can resume the dialogues there.
  useEffect(() => {
    if (storyKey && step >= 1 && step <= total)
      saveStory(storyKey, step, total);
  }, [storyKey, step, total]);

  if (!level || !lesson || !storyKey) return <Navigate to="/" replace />;
  // A step out of range (an old link): back to the lesson.
  if (!current || !lines)
    return <Navigate to={courseLessonPath(level.id, lesson.id)} replace />;

  const lessonPath = courseLessonPath(level.id, lesson.id);
  const last = step === steps.length;
  // Opened from the journey map: every step keeps the flag and the run ends on the map.
  const backTo = toMap ? journeyPath(level.id) : lessonPath;
  const nextTo = courseRunPath(level.id, lesson.id, step + 1);

  return (
    <DialogueReader
      // A new step starts its player at the first line.
      key={step}
      title={t.courseExercises(current)}
      subtitle={<span lang="zh-Hans">{t.courseExerciseChinese(current)}</span>}
      lines={lines}
      backTo={backTo}
      backLabel={toMap ? t.journey.toMap : t.lessonN(lesson.id)}
      view={view}
      onView={setView}
      progress={
        <div className="course-run-progress">
          <div
            className="course-run-bar"
            role="progressbar"
            aria-label={t.lessonProgressLabel}
            aria-valuemin={1}
            aria-valuemax={steps.length}
            aria-valuenow={step}
          >
            <span style={{ width: `${(step / steps.length) * 100}%` }} />
          </div>
          <span className="course-run-count">
            {t.stepOfTotal(step, steps.length)}
          </span>
        </div>
      }
      footer={
        <Link
          className="course-run-next"
          to={last ? backTo : toMap ? `${nextTo}?${FROM_JOURNEY}` : nextTo}
          onClick={
            last
              ? () => {
                  clearStory(storyKey);
                  saveStoryRead(storyKey);
                }
              : undefined
          }
        >
          {last ? t.finishLesson : t.nextExercise}
        </Link>
      }
    />
  );
}
