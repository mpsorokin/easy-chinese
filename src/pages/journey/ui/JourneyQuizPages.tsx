import { Suspense, use } from 'react';
import { Navigate } from 'react-router';
import {
  coursePart,
  loadDialogues,
  useCourseParams,
  useLevelParam,
} from '@/entities/course/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { QuizPage } from '@/widgets/quiz/index.ts';
import { journeyPath } from '@/shared/config/index.ts';
import {
  PASS_GRADE,
  journeyKey,
  getProgress,
  saveReview,
  saveStep,
} from '@/entities/practice/index.ts';
import {
  REVIEW_MAX,
  reviewItems,
  reviewKey,
} from '@/features/journey/index.ts';
import {
  checkpointQuiz,
  practiceQuiz,
  reviewQuiz,
} from '@/pages/journey/model/journeyQuiz.ts';

// '/hsk/<level>/journey/practice/<lesson>/<part>': a mixed round over one part.
export function JourneyPracticePage() {
  const { level, lesson, part } = useCourseParams();
  if (!level) return <Navigate to="/" replace />;
  const back = journeyPath(level.id);
  if (!lesson || !coursePart(lesson, part)?.length)
    return <Navigate to={back} replace />;
  return (
    <QuizPage
      key={`${level.id}:${lesson.id}:${part}`}
      session={journeyKey(level.id, lesson.id, 'practice', part)}
      title={t.journey.practiceTitle(lesson.id, part)}
      resultHeading={{
        kicker: t.lessonN(lesson.id),
        title: t.journey.kinds.practice,
        description: t.partN(part),
      }}
      journeyLabel={`${t.levelTitle(level.id)} · ${t.tabJourney}`}
      back={back}
      exitLabel={t.journey.toMap}
      build={() => practiceQuiz(level, lesson, part)}
      onFinish={(...round) =>
        saveStep(journeyKey(level.id, lesson.id, 'practice', part), ...round)
      }
    />
  );
}

// '/hsk/<level>/journey/checkpoint/<lesson>': the whole lesson; four of five stars seal it.
// The dialogues it asks about come in their own chunk (loadDialogues).
export function JourneyCheckpointPage() {
  return (
    <Suspense fallback={null}>
      <JourneyCheckpoint />
    </Suspense>
  );
}

function JourneyCheckpoint() {
  const { level, lesson } = useCourseParams();
  if (!level) return <Navigate to="/" replace />;
  const back = journeyPath(level.id);
  if (!lesson) return <Navigate to={back} replace />;
  const dialogues = use(loadDialogues(lesson.id));
  return (
    <QuizPage
      key={`${level.id}:${lesson.id}`}
      session={journeyKey(level.id, lesson.id, 'checkpoint')}
      className="journey-checkpoint"
      title={t.journey.checkpointTitle(lesson.id)}
      resultHeading={{
        kicker: t.lessonN(lesson.id),
        title: t.journey.kinds.checkpoint,
        description:
          lesson.descriptions?.words ??
          (lesson.id === 1 ? t.journey.greetings : t.journey.hints.checkpoint),
      }}
      journeyLabel={`${t.levelTitle(level.id)} · ${t.tabJourney}`}
      back={back}
      exitLabel={t.journey.toMap}
      build={() => checkpointQuiz(level, lesson, dialogues)}
      onFinish={(...round) =>
        saveStep(journeyKey(level.id, lesson.id, 'checkpoint'), ...round)
      }
      resultNote={(_right, _total, grade) => (
        <span className="journey-seal">
          {grade >= PASS_GRADE ? t.journey.sealed : t.journey.notSealed}
        </span>
      )}
    />
  );
}

// '/hsk/<level>/journey/review': the characters and words due, longest overdue first.
export function JourneyReviewPage() {
  const level = useLevelParam();
  if (!level) return <Navigate to="/" replace />;
  return (
    <QuizPage
      key={level.id}
      session={reviewKey(level.id)}
      title={t.journey.review}
      resultHeading={{
        kicker: t.levelTitle(level.id),
        title: t.journey.review,
      }}
      journeyLabel={`${t.levelTitle(level.id)} · ${t.tabJourney}`}
      back={journeyPath(level.id)}
      exitLabel={t.journey.toMap}
      // Items due now (read at build time, so "again" takes the ones still due).
      build={() =>
        reviewQuiz(
          level,
          reviewItems(getProgress(), Date.now()).slice(0, REVIEW_MAX),
        )
      }
      onFinish={(_grade, stars, result) =>
        saveReview(reviewKey(level.id), stars, result)
      }
    />
  );
}
