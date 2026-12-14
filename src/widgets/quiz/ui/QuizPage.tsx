import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Navigate, useNavigate } from 'react-router';
import {
  clearQuiz,
  loadQuiz,
  saveQuiz,
  saveQuizAnswer,
  type Grade,
  type Question,
  type QuizAnswer,
} from '@/entities/practice/index.ts';
import { t } from '@/shared/i18n/index.ts';
import QuizHeader from '@/widgets/quiz/ui/QuizHeader.tsx';
import QuizRunner from '@/widgets/quiz/ui/QuizRunner.tsx';

// getRandomValues is also available on plain HTTP on the local network.
const newRoundId = () => crypto.getRandomValues(new Uint32Array(4)).join('-');

const startRound = (build: () => Question[]) => ({
  questions: build(),
  answers: [] as QuizAnswer[],
  roundId: newRoundId(),
  pendingReveal: undefined as true | undefined,
});

// Give this page a key that changes with the exercise so that route changes start a new round.
export default function QuizPage({
  session,
  title,
  back,
  build,
  onFinish,
  onComplete,
  exitLabel = t.quizToLesson,
  resultNote,
  resultStars,
  className,
  subtitle,
  instructions,
  closeIcon = t.quizExit,
  manualNext,
  trackActivity = true,
  mistakes = false,
  canResume,
}: {
  session: string;
  title: ReactNode;
  back: string;
  build: () => Question[];
  onFinish?: (grade: Grade) => void;
  onComplete?: (answers: QuizAnswer[]) => void;
  exitLabel?: string;
  resultNote?: (right: number, total: number, grade: Grade) => ReactNode;
  resultStars?: (right: number, total: number) => number;
  className?: string;
  subtitle?: ReactNode;
  instructions?: ReactNode;
  closeIcon?: ReactNode;
  manualNext?: boolean;
  trackActivity?: boolean;
  // Class lesson rounds only: record mistakes under `session` and offer Add to Mistakes.
  mistakes?: boolean;
  // Whether a saved round is still worth resuming; otherwise a new one starts.
  canResume?: (saved: NonNullable<ReturnType<typeof loadQuiz>>) => boolean;
}) {
  const navigate = useNavigate();
  const [round, setRound] = useState(() => {
    const saved = loadQuiz(session);
    if (!saved || (canResume && !canResume(saved))) return startRound(build);
    return { ...saved, roundId: saved.roundId ?? newRoundId() };
  });
  const { questions, roundId, answers, pendingReveal } = round;

  useEffect(() => {
    if (questions.length)
      saveQuiz(session, questions, answers, roundId, pendingReveal);
  }, [session, questions, answers, roundId, pendingReveal]);

  if (!questions.length) return <Navigate to={back} replace />;

  const restart = () => {
    clearQuiz(session);
    setRound(startRound(build));
  };
  // Mid-round only: before the first answer there is nothing to reset, and the result
  // screen has its own Again button.
  const canReset = answers.length > 0 && answers.length < questions.length;

  return (
    <main
      className={
        'app page-frame quiz-page' + (className ? ` ${className}` : '')
      }
    >
      <QuizHeader
        title={title}
        back={back}
        exitLabel={exitLabel}
        subtitle={subtitle}
        closeIcon={closeIcon}
        onReset={canReset ? restart : undefined}
      />
      {instructions}
      <QuizRunner
        key={roundId}
        roundId={roundId}
        questions={questions}
        initialAnswers={answers}
        pendingReveal={pendingReveal}
        onProgress={(next) => {
          const reveal = next.at(-1)?.skipped;
          saveQuiz(session, questions, next, roundId, reveal);
          setRound((r) => ({ ...r, answers: next, pendingReveal: reveal }));
          if (next.length === questions.length) onComplete?.(next);
        }}
        onRevealComplete={(next) => {
          saveQuiz(session, questions, next, roundId);
          setRound((r) => ({ ...r, answers: next, pendingReveal: undefined }));
        }}
        onFinish={onFinish}
        onAnswer={(question, outcome, index) =>
          saveQuizAnswer(
            question,
            `${roundId}:${index}`,
            mistakes ? session : undefined,
            outcome,
            trackActivity,
          )
        }
        exitLabel={exitLabel}
        resultNote={resultNote}
        resultStars={resultStars}
        manualNext={manualNext}
        canAddToMistakes={mistakes}
        onAgain={restart}
        onExit={() => void navigate(back)}
      />
    </main>
  );
}
