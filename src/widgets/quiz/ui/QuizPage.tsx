import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Navigate, useNavigate } from 'react-router';
import {
  announceFinished,
  clearQuiz,
  loadQuiz,
  saveQuiz,
  newRoundId,
  saveMistakes,
  saveQuizAnswer,
  type Grade,
  type QuizAnswer,
  type QuizReview,
  type RoundResult,
} from '@/entities/practice/index.ts';
import { type Question } from '@/entities/exercise/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import { t } from '@/shared/i18n/index.ts';
import QuizHeader from '@/widgets/quiz/ui/QuizHeader.tsx';
import QuizResult from './QuizResult.tsx';
import type { ResultHeading } from './ResultScreen.tsx';
import QuizRunner from '@/widgets/quiz/ui/QuizRunner.tsx';
import { useRoundClock } from '@/widgets/quiz/model/useRoundClock.ts';

const startRound = (build: () => Question[]) => ({
  questions: build(),
  answers: [] as QuizAnswer[],
  roundId: newRoundId(),
  pendingReveal: undefined as true | undefined,
  review: undefined as QuizReview | undefined,
  // Time spent before this page was opened, in ms (see useRoundClock).
  elapsed: 0 as number | undefined,
});

type Round = ReturnType<typeof startRound>;

const saveRound = (
  session: string,
  round: Round,
  elapsed: number | undefined,
) =>
  saveQuiz(
    session,
    round.questions,
    round.answers,
    round.roundId,
    round.pendingReveal,
    elapsed,
    round.review,
  );

// Give this page a key that changes with the exercise so that route changes start a new round.
export default function QuizPage({
  session,
  title,
  back,
  build,
  onFinish,
  exitLabel = t.quizToLesson,
  resultNote,
  resultHeading,
  journeyLabel,
  className,
  subtitle,
  instructions,
  closeIcon,
  backLabel,
  manualNext,
  trackActivity = true,
  mistakes = false,
  exam,
  readUnheard,
  onAnswer,
  resultActions,
}: {
  session: string;
  title: ReactNode;
  back: string;
  build: () => Question[];
  // The grade (1 to 3), stars (0 to 5), right answers and time of the finished round.
  onFinish?: (grade: Grade, stars: number, result: RoundResult) => void;
  exitLabel?: string;
  resultNote?: (right: number, total: number, grade: Grade) => ReactNode;
  resultHeading?: ResultHeading;
  journeyLabel?: string;
  className?: string;
  subtitle?: ReactNode;
  instructions?: ReactNode;
  closeIcon?: ReactNode;
  backLabel?: string;
  manualNext?: boolean;
  trackActivity?: boolean | 'daily';
  // Record mistakes under `session` and offer Add to Mistakes.
  mistakes?: boolean;
  // No hints and no word on the answers until the end, nor Add to Mistakes.
  exam?: boolean;
  readUnheard?: boolean; // see QuizRunner
  onAnswer?: (question: Question, right: boolean) => void;
  // More to do from the result screen.
  resultActions?: ReactNode;
}) {
  const navigate = useNavigate();
  const [round, setRound] = useState((): Round => {
    const saved = loadQuiz(session);
    if (!saved) return startRound(build);
    return {
      ...saved,
      roundId: saved.roundId ?? newRoundId(),
      pendingReveal: saved.pendingReveal,
      review: saved.review,
      elapsed: saved.elapsed,
    };
  });
  const { questions, roundId, answers, pendingReveal, review } = round;
  const [complete, setComplete] = useState(false);
  const [seconds, setSeconds] = useState(() =>
    round.elapsed === undefined ? undefined : Math.round(round.elapsed / 1000),
  );
  const elapsed = useRoundClock(session, roundId, round.elapsed);
  // The round last written to storage. Answers are saved in the event handler itself (a
  // finished round may navigate away before any effect runs); the effect then only saves a
  // round no handler has: a new or resumed one.
  const savedRound = useRef<Round | undefined>(undefined);
  const persist = (next: Round) => {
    saveRound(session, next, elapsed());
    savedRound.current = next;
  };

  useEffect(() => {
    if (!round.questions.length || savedRound.current === round) return;
    saveRound(session, round, elapsed());
    savedRound.current = round;
  }, [session, round, elapsed]);

  if (!questions.length) return <Navigate to={back} replace />;

  const restart = () => {
    clearQuiz(session);
    if (complete) document.scrollingElement?.scrollTo(0, 0);
    setComplete(false);
    setRound(startRound(build));
  };
  if (complete)
    return (
      <QuizResult
        heading={
          resultHeading ?? { kicker: backLabel, title, description: subtitle }
        }
        back={{ to: back, label: journeyLabel ?? backLabel ?? exitLabel }}
        answers={answers}
        seconds={seconds}
        resultNote={resultNote}
      >
        <button
          type="button"
          className="result-action primary"
          onClick={() => void navigate(back)}
        >
          {journeyLabel ? t.round.continueJourney : exitLabel}{' '}
          <WriteIcon name="arrow" />
        </button>
        <button type="button" className="result-action" onClick={restart}>
          <WriteIcon name="restart" /> {t.round.retry}
        </button>
        {resultActions}
      </QuizResult>
    );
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
        review={review}
        onReview={(next) => {
          const updated = { ...round, review: next };
          persist(updated);
          setRound(updated);
        }}
        onProgress={(next, pending) => {
          const updated = {
            ...round,
            answers: next,
            // Kept for the one who leaves before Next; a finished round only after a skip.
            pendingReveal:
              pending &&
              (next.length < questions.length || next.at(-1)?.skipped)
                ? (true as const)
                : undefined,
            review: undefined,
          };
          persist(updated);
          setRound(updated);
          // An exam does not tell its mistakes, on the list neither, before it is over.
          if (exam && mistakes && next.length === questions.length)
            saveMistakes(
              session,
              questions.filter((_, k) => !next[k]?.right),
            );
        }}
        onRevealComplete={(next) => {
          const updated = { ...round, answers: next, pendingReveal: undefined };
          persist(updated);
          setRound(updated);
        }}
        onFinish={(grade, stars, result) => {
          const ms = elapsed();
          const duration = ms === undefined ? undefined : Math.round(ms / 1000);
          setSeconds(duration);
          onFinish?.(grade, stars, {
            ...result,
            ...(duration !== undefined && { seconds: duration }),
          });
          announceFinished('round');
        }}
        onAnswer={(question, outcome) => {
          saveQuizAnswer(
            question,
            mistakes && !exam ? session : undefined,
            outcome,
            trackActivity,
          );
          onAnswer?.(question, outcome === 'right');
        }}
        onComplete={() => setComplete(true)}
        manualNext={manualNext}
        canAddToMistakes={mistakes && !exam}
        exam={exam}
        readUnheard={readUnheard}
      />
    </main>
  );
}
