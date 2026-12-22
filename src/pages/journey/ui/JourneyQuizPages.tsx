import { Suspense, use } from 'react';
import { Navigate } from 'react-router';
import { coursePart, loadDialogues } from '@/entities/course/index.ts';
import type { Grade } from '@/entities/practice/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { QuizPage } from '@/widgets/quiz/index.ts';
import { journeyPath } from '@/shared/config/index.ts';
import { useCourseParams, useLevelParam } from '@/entities/course/index.ts';
import { PASS_GRADE, XP, journeyKey } from '@/entities/practice/index.ts';
import { getProgress } from '@/entities/practice/index.ts';
import { saveStep } from '@/entities/practice/index.ts';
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
import '@/pages/journey/ui/journeyQuiz.css';

// XP of a finished round: one per right answer, plus the bonus for passing.
const roundXp = (right: number, grade: Grade) =>
  right * XP.answer + (grade >= PASS_GRADE ? XP.step : 0);

const xpNote = (right: number, _total: number, grade: Grade) =>
  t.journey.xpGained(roundXp(right, grade));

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
      back={back}
      exitLabel={t.journey.toMap}
      build={() => practiceQuiz(level, lesson, part)}
      onFinish={(grade) =>
        saveStep(journeyKey(level.id, lesson.id, 'practice', part), grade)
      }
      resultNote={xpNote}
    />
  );
}

// '/hsk/<level>/journey/checkpoint/<lesson>': the whole lesson; two stars seal it.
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
      back={back}
      exitLabel={t.journey.toMap}
      build={() => checkpointQuiz(level, lesson, dialogues)}
      onFinish={(grade) =>
        saveStep(journeyKey(level.id, lesson.id, 'checkpoint'), grade)
      }
      resultNote={(right, total, grade) => (
        <>
          <span
            className={'journey-seal' + (grade >= PASS_GRADE ? ' sealed' : '')}
          >
            {grade >= PASS_GRADE ? t.journey.sealed : t.journey.notSealed}
          </span>{' '}
          {xpNote(right, total, grade)}
        </>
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
      back={journeyPath(level.id)}
      exitLabel={t.journey.toMap}
      // Items due now (read at build time, so "again" takes the ones still due).
      build={() =>
        reviewQuiz(
          level,
          reviewItems(getProgress(), Date.now()).slice(0, REVIEW_MAX),
        )
      }
      onFinish={() => {}}
      resultNote={(right) => t.journey.xpGained(right * XP.answer)}
    />
  );
}
