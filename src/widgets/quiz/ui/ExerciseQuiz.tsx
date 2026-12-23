import { saveExercise } from '@/entities/practice/index.ts';
import { t } from '@/shared/i18n/index.ts';
import {
  buildQuiz,
  type QuizId,
  type QuizInput,
} from '@/entities/exercise/index.ts';
import QuizPage from '@/widgets/quiz/ui/QuizPage.tsx';

// One quiz exercise of a topic, a lesson part or a radical. The unfinished round is kept
// under '<progressKey>:<exercise>', the best grade and stars under progressKey.
// Give it a key that changes with the route so that back/forward start a new quiz.
export default function ExerciseQuiz({
  progressKey,
  exercise,
  input,
  title,
  resultContext,
  backLabel,
  back,
  exitLabel,
  mistakes,
}: {
  progressKey: string;
  exercise: QuizId;
  // Built lazily: only a new round needs it, a resumed one has its questions.
  input: () => QuizInput;
  title: string;
  resultContext?: string;
  backLabel?: string;
  back: string;
  exitLabel?: string;
  // Record wrong answers under the round's session and offer Add to Mistakes.
  mistakes?: boolean;
}) {
  return (
    <QuizPage
      session={`${progressKey}:${exercise}`}
      backLabel={backLabel}
      title={title}
      resultHeading={{
        kicker: resultContext ?? backLabel,
        title: t.exercises[exercise].title,
      }}
      back={back}
      exitLabel={exitLabel}
      mistakes={mistakes}
      build={() => buildQuiz(exercise, input())}
      onFinish={(grade, stars, result) =>
        saveExercise(progressKey, exercise, grade, stars, result)
      }
    />
  );
}
