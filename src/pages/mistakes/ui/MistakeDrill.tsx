import { useState, type ReactNode } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router';
import {
  announceFinished,
  clearQuiz,
  getProgress,
  loadSessions,
  mistakesSession,
  mistakesSessions,
  newRoundId,
  pendingEntries,
  quizStars,
  saveItemReviewed,
  saveQuiz,
  saveQuizAnswer,
  type QuizAnswer,
  type RoundResult,
} from '@/entities/practice/index.ts';
import { QUEUE_PARAM } from '@/shared/config/index.ts';
import type { Question } from '@/entities/exercise/index.ts';
import { stars, t } from '@/shared/i18n/index.ts';
import { Toast, useFocusOnMount, WriteIcon } from '@/shared/ui/index.ts';
import { QuizHeader, QuizRunner, useRoundClock } from '@/widgets/quiz/index.ts';
import {
  itemsLeft,
  itemsOf,
  queueQuestions,
  splitQueues,
  withRetry,
} from '@/pages/mistakes/model/queue.ts';
import '@/shared/ui/quiz.css';
import '@/pages/mistakes/ui/mistakes.css';

// What a list of mistakes is worked through with.
type Drill<Entry, Step> = {
  scope: string;
  entries: readonly Entry[];
  itemOf: (entry: Entry) => string;
  // The types of exercise a word must pass, and a new question of one of them. `waiting`:
  // every word on the list, whichever queue it is in.
  steps: readonly Step[];
  ask: (
    step: Step,
    entry: Entry,
    waiting: readonly Entry[],
  ) => Question | undefined;
};

type Queue = {
  session: string; // where it is saved
  roundId: string;
  questions: Question[];
  answers: QuizAnswer[];
  elapsed: number | undefined;
  number: number; // on the list, from 1
  queues: number; // on the list when it was opened
};

// Queue `number` of the list: the unfinished one it is, or a new one. None if the list has
// no such queue.
function openQueue<Entry, Step>(
  drill: Drill<Entry, Step>,
  number: number,
): Queue | undefined {
  const { scope, entries, itemOf, steps, ask } = drill;
  const waiting = pendingEntries(
    getProgress().mistakes,
    scope,
    entries,
    itemOf,
  );
  const sessions = mistakesSessions(loadSessions().quiz, scope);
  const queues = splitQueues(waiting, itemOf, sessions);
  const used = new Set(queues.flatMap(({ saved }) => saved?.key ?? []));
  for (const [key] of sessions) if (!used.has(key)) clearQuiz(key);

  const queue = queues[number - 1];
  if (!queue) return undefined;
  const place = { number, queues: queues.length };
  if (queue.saved) {
    const { key, round } = queue.saved;
    return {
      ...place,
      session: key,
      roundId: round.roundId ?? newRoundId(),
      questions: round.questions,
      answers: round.answers,
      elapsed: round.elapsed,
    };
  }
  const questions = queueQuestions(queue.entries, steps, (step, entry) =>
    ask(step, entry, waiting),
  );
  if (!questions.length) return undefined;
  let slot = 1;
  while (used.has(mistakesSession(scope, slot))) slot++;
  return {
    ...place,
    session: mistakesSession(scope, slot),
    roundId: newRoundId(),
    questions,
    answers: [],
    elapsed: 0,
  };
}

function QueueResult({
  answers,
  more,
  back,
  onNext,
}: {
  answers: readonly QuizAnswer[];
  more: boolean; // another queue is waiting
  back: string;
  onNext: () => void;
}) {
  const heading = useFocusOnMount<HTMLHeadingElement>();
  const right = answers.filter((answer) => answer.right).length;
  return (
    <div className="quiz-result">
      <div className="quiz-result-stars">
        {stars(quizStars(right, answers.length), 5)}
      </div>
      <h2 ref={heading} tabIndex={-1}>
        {more ? t.mistakes.queueDone : t.mistakes.allDone}
      </h2>
      <p>{t.quizScore(right, answers.length)}</p>
      <div className="quiz-result-actions">
        <Link className={more ? 'btn' : 'btn primary'} to={back}>
          {t.classMistakes}
        </Link>
        {more && (
          <button className="btn primary" onClick={onNext}>
            {t.mistakes.nextQueue}
          </button>
        )}
      </div>
    </div>
  );
}

// '…/mistakes/drill?queue=2': the list a queue at a time, from the first by default. Each word answers every type of exercise,
// mixed with the other words of the queue; a missed question comes back later in it. A word
// leaves the list with its last exercise. A queue left midway resumes where it stopped.
export default function MistakeDrill<Entry, Step>({
  title,
  back,
  trackActivity = true,
  onQueueDone,
  ...drill
}: Drill<Entry, Step> & {
  title: ReactNode;
  back: string;
  trackActivity?: boolean | 'daily';
  // All answers of a finished queue, the repeated ones too.
  onQueueDone?: (result: RoundResult) => void;
}) {
  const { scope } = drill;
  const [params, setParams] = useSearchParams();
  const [queue, setQueue] = useState(() =>
    openQueue(drill, Number(params.get(QUEUE_PARAM) ?? 1)),
  );
  const [showResult, setShowResult] = useState(false);
  const [toast, setToast] = useState({ message: '', id: 0 });
  const elapsed = useRoundClock(
    queue?.session ?? '',
    queue?.roundId ?? '',
    queue?.elapsed,
  );

  if (!queue) return <Navigate to={back} replace />;

  const answered = (answers: QuizAnswer[]) => {
    const index = answers.length - 1;
    const question = queue.questions[index];
    if (!question) return;
    const right = answers[index]?.right === true;
    saveQuizAnswer(
      question,
      undefined,
      right ? 'right' : 'wrong',
      trackActivity,
    );
    const questions = right
      ? queue.questions
      : withRetry(queue.questions, index);
    const next = { ...queue, questions, answers };
    const ms = elapsed();
    // Nothing is kept of a finished one.
    saveQuiz(queue.session, questions, answers, queue.roundId, undefined, ms);
    setQueue(next);

    const { item } = question;
    if (item && !itemsLeft(next).has(item)) {
      saveItemReviewed(scope, item);
      setToast(({ id }) => ({
        message: t.mistakes.wordDone(item),
        id: id + 1,
      }));
    }
    if (answers.length < questions.length) return;
    onQueueDone?.({
      right: answers.filter((answer) => answer.right).length,
      total: answers.length,
      ...(ms !== undefined && { seconds: Math.round(ms / 1000) }),
    });
    announceFinished('round');
  };

  const words = itemsOf(queue.questions).size;
  return (
    <main className="app page-frame quiz-page mistakes-quiz">
      <QuizHeader
        title={title}
        subtitle={
          !showResult && (
            <p className="mistakes-context">
              {t.mistakes.drillProgress(
                queue.number,
                queue.queues,
                words - itemsLeft(queue).size,
                words,
              )}
            </p>
          )
        }
        closeIcon={<WriteIcon name="back" />}
        back={back}
        exitLabel={t.classMistakes}
      />
      {showResult ? (
        <QueueResult
          answers={queue.answers}
          more={queue.queues > 1}
          back={back}
          onNext={() => {
            // The finished one is off the list, so the next has taken its number.
            const number = queue.number < queue.queues ? queue.number : 1;
            setQueue(openQueue(drill, number));
            setShowResult(false);
            setParams(
              (now) => {
                now.set(QUEUE_PARAM, String(number));
                return now;
              },
              { replace: true },
            );
          }}
        />
      ) : (
        <>
          <p className="mistakes-review-rule">{t.mistakes.drillRule}</p>
          <QuizRunner
            key={queue.roundId}
            roundId={queue.roundId}
            questions={queue.questions}
            initialAnswers={queue.answers}
            onProgress={answered}
            onComplete={() => setShowResult(true)}
            onAgain={() => {}}
            onExit={() => {}}
          />
        </>
      )}
      <Toast message={toast.message || undefined} id={toast.id} />
    </main>
  );
}
