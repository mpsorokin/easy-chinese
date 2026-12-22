import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Navigate, useNavigate } from 'react-router';
import {
  announceFinished,
  clearQuiz,
  loadQuiz,
  saveQuiz,
  saveQuizAnswer,
  type Grade,
  type QuizAnswer,
  type RoundResult,
} from '@/entities/practice/index.ts';
import { type Question } from '@/entities/exercise/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import { t } from '@/shared/i18n/index.ts';
import QuizHeader from '@/widgets/quiz/ui/QuizHeader.tsx';
import QuizRunner from '@/widgets/quiz/ui/QuizRunner.tsx';
import { useRoundClock } from '@/widgets/quiz/model/useRoundClock.ts';

// getRandomValues is also available on plain HTTP on the local network.
const newRoundId = () => crypto.getRandomValues(new Uint32Array(4)).join('-');

const startRound = (build: () => Question[]) => ({
  questions: build(),
  answers: [] as QuizAnswer[],
  roundId: newRoundId(),
  pendingReveal: undefined as true | undefined,
  // Time spent before this page was opened, in ms (see useRoundClock).
  elapsed: 0 as number | undefined,
});

// Give this page a key that changes with the exercise so that route changes start a new round.
export default function QuizPage({
  session,
  title,
  back,
  build,
  onFinish,
  exitLabel = t.quizToLesson,
  resultNote,
  className,
  subtitle,
  instructions,
  closeIcon,
  backLabel,
  manualNext,
  trackActivity = true,
  mistakes = false,
  canResume,
}: {
  session: string;
  title: ReactNode;
  back: string;
  build: () => Question[];
  // The grade (1 to 3), stars (0 to 5), right answers and time of the finished round.
  onFinish?: (grade: Grade, stars: number, result: RoundResult) => void;
  exitLabel?: string;
  resultNote?: (right: number, total: number, grade: Grade) => ReactNode;
  className?: string;
  subtitle?: ReactNode;
  instructions?: ReactNode;
  closeIcon?: ReactNode;
  backLabel?: string;
  manualNext?: boolean;
  trackActivity?: boolean | 'daily';
  // Class lesson rounds only: record mistakes under `session` and offer Add to Mistakes.
  mistakes?: boolean;
  // Whether a saved round is still worth resuming; otherwise a new one starts.
  canResume?: (saved: NonNullable<ReturnType<typeof loadQuiz>>) => boolean;
}) {
  const navigate = useNavigate();
  const [round, setRound] = useState(() => {
    const saved = loadQuiz(session);
    if (!saved || (canResume && !canResume(saved))) return startRound(build);
    return {
      ...saved,
      roundId: saved.roundId ?? newRoundId(),
      elapsed: saved.elapsed,
    };
  });
  const { questions, roundId, answers, pendingReveal } = round;
  const elapsed = useRoundClock(session, roundId, round.elapsed);
  // The round last written to storage. Answers are saved in the event handler itself (a
  // finished round may navigate away before any effect runs); the effect then only saves a
  // round no handler has: a new or resumed one.
  const savedRound = useRef<typeof round | undefined>(undefined);
  const persist = (next: typeof round) => {
    saveQuiz(
      session,
      next.questions,
      next.answers,
      next.roundId,
      next.pendingReveal,
      elapsed(),
    );
    savedRound.current = next;
  };

  useEffect(() => {
    if (!round.questions.length || savedRound.current === round) return;
    saveQuiz(
      session,
      round.questions,
      round.answers,
      round.roundId,
      round.pendingReveal,
      elapsed(),
    );
    savedRound.current = round;
  }, [session, round, elapsed]);

  if (!questions.length) return <Navigate to={back} replace />;

  const restart = () => {
    clearQuiz(session);
    setRound(startRound(build));
  };
  const choiceRound = questions.every((question) => question.kind === 'choice');
  const context = choiceRound ? backLabel : undefined;
  // Mid-round only: before the first answer there is nothing to reset, and the result
  // screen has its own Again button.
  const canReset = answers.length > 0 && answers.length < questions.length;

  return (
    <main
      className={
        'app page-frame quiz-page' +
        (choiceRound ? ' choice-page' : '') +
        (className ? ` ${className}` : '')
      }
    >
      <QuizHeader
        title={context ? undefined : title}
        back={back}
        // The link shows the context, so its accessible name must contain it too.
        exitLabel={context ? `${exitLabel}: ${context}` : exitLabel}
        subtitle={subtitle}
        closeIcon={
          closeIcon ??
          (choiceRound ? (
            <>
              <WriteIcon name="back" />
              {context}
            </>
          ) : undefined)
        }
        onReset={canReset ? restart : undefined}
      />
      {instructions}
      <QuizRunner
        key={roundId}
        roundId={roundId}
        heading={
          context && (
            <h1 className="quiz-heading">
              <span className="visually-hidden">{context} · </span>
              {title}
            </h1>
          )
        }
        questions={questions}
        initialAnswers={answers}
        pendingReveal={pendingReveal}
        onProgress={(next) => {
          const updated = {
            ...round,
            answers: next,
            pendingReveal: next.at(-1)?.skipped,
          };
          persist(updated);
          setRound(updated);
        }}
        onRevealComplete={(next) => {
          const updated = { ...round, answers: next, pendingReveal: undefined };
          persist(updated);
          setRound(updated);
        }}
        onFinish={(grade, stars, result) => {
          const ms = elapsed();
          onFinish?.(grade, stars, {
            ...result,
            ...(ms !== undefined && { seconds: Math.round(ms / 1000) }),
          });
          announceFinished('round');
        }}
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
        manualNext={manualNext}
        canAddToMistakes={mistakes}
        onAgain={restart}
        onExit={() => void navigate(back)}
      />
    </main>
  );
}
