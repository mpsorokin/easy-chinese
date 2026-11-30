import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import type { Question } from '@/entities/exercise/model/index.ts';
import type { Grade } from '@/entities/exercise/model/grading.ts';
import { t } from '@/shared/i18n/en.ts';
import ThemeControl from '@/features/toggle-theme/ui/ThemeControl.tsx';
import { useProgress } from '@/entities/progress/model/useProgress.ts';
import {
  clearQuiz,
  loadQuiz,
  saveQuiz,
} from '@/entities/progress/model/sessionStore.ts';
import type { QuizAnswer } from '@/entities/progress/model/sessionStore.ts';
import QuizRunner from '@/widgets/quiz/ui/QuizRunner.tsx';

// Ties the words of a "Write the word" round to their saved series (see wordWriting.ts).
// Not crypto.randomUUID: it is missing on plain http, such as the dev server on the LAN.
const newWritingRoundId = (questions: Question[]) =>
  questions.some((q) => q.kind === 'write')
    ? crypto.getRandomValues(new Uint32Array(4)).join('-')
    : undefined;

// The page around a quiz: close link, title and the runner. Pages that use it must give it
// a `key` that changes with the exercise, so new route params build new questions.
// Every answer feeds the review boxes and today's XP. With a `session` key the round is
// saved after each answer, and opening the page again resumes it where it was left.
export default function QuizPage({
  session,
  title,
  back,
  build,
  onFinish,
  exitLabel,
  resultNote,
  className,
}: {
  session?: string;
  title: ReactNode;
  back: string;
  build: () => Question[];
  onFinish: (grade: Grade) => void;
  exitLabel?: string;
  resultNote?: (right: number, total: number, grade: Grade) => ReactNode;
  className?: string;
}) {
  const navigate = useNavigate();
  const { answer } = useProgress();
  // A new round (same exercise, new shuffle) on "again".
  const [round, setRound] = useState(0);
  const [start] = useState(() => {
    const saved = session ? loadQuiz(session) : undefined;
    if (saved) return saved;
    return {
      questions: build(),
      answers: [] as QuizAnswer[],
      roundId: undefined,
    };
  });
  const [questions, setQuestions] = useState<Question[]>(start.questions);
  const [initialAnswers, setInitialAnswers] = useState(start.answers);
  const [roundId, setRoundId] = useState(
    () => start.roundId ?? newWritingRoundId(start.questions),
  );

  // A writing round is saved before its first answer, so its word order survives a reload.
  useEffect(() => {
    if (session && roundId)
      saveQuiz(session, questions, initialAnswers, roundId);
  }, [session, roundId, questions, initialAnswers]);

  if (questions.length === 0) return <Navigate to={back} replace />;

  return (
    <main
      className={
        'app page-frame quiz-page' + (className ? ` ${className}` : '')
      }
    >
      <header className="quiz-head">
        <Link
          className="quiz-close"
          to={back}
          aria-label={exitLabel ?? t.quizToLesson}
        >
          {t.quizExit}
        </Link>
        <h1>{title}</h1>
        <ThemeControl />
      </header>
      <QuizRunner
        key={round}
        roundId={roundId}
        questions={questions}
        initialAnswers={initialAnswers}
        onProgress={(answers) => {
          if (session) saveQuiz(session, questions, answers, roundId);
        }}
        onFinish={onFinish}
        onAnswer={(q, right) => answer(q.item, right)}
        exitLabel={exitLabel}
        resultNote={resultNote}
        onAgain={() => {
          if (session) clearQuiz(session);
          const next = build();
          setInitialAnswers([]);
          setQuestions(next);
          setRoundId(newWritingRoundId(next));
          setRound((r) => r + 1);
        }}
        onExit={() => void navigate(back)}
      />
    </main>
  );
}
