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
  saveItemReviewed,
  saveMistakesTry,
  saveQuiz,
  saveQuizAnswer,
  type QuizAnswer,
  type QuizReview,
} from '@/entities/practice/index.ts';
import { QUEUE_PARAM } from '@/shared/config/index.ts';
import type { Question } from '@/entities/exercise/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { Toast, WriteIcon } from '@/shared/ui/index.ts';
import {
  QuizHeader,
  QuizResult,
  QuizRunner,
  useRoundClock,
} from '@/widgets/quiz/index.ts';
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
  sessions?: string; // what the queues are saved under, when not the scope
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
  review?: QuizReview; // a typed answer being compared when the page was left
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
  const { scope, entries, itemOf, steps, ask, sessions: name = scope } = drill;
  const waiting = pendingEntries(
    getProgress().mistakes,
    scope,
    entries,
    itemOf,
  );
  const sessions = mistakesSessions(loadSessions().quiz, name);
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
      ...(round.review && { review: round.review }),
      elapsed: round.elapsed,
    };
  }
  const questions = queueQuestions(queue.entries, steps, (step, entry) =>
    ask(step, entry, waiting),
  );
  if (!questions.length) return undefined;
  let slot = 1;
  while (used.has(mistakesSession(name, slot))) slot++;
  return {
    ...place,
    session: mistakesSession(name, slot),
    roundId: newRoundId(),
    questions,
    answers: [],
    elapsed: 0,
  };
}

export default function MistakeDrill<Entry, Step>({
  title,
  back,
  backLabel = t.classMistakes,
  rule = t.mistakes.drillRule,
  labelOf = (item) => item,
  className,
  trackActivity = true,
  manualNext,
  readUnheard,
  ...drill
}: Drill<Entry, Step> & {
  title: ReactNode;
  back: string;
  backLabel?: string;
  rule?: string; // when an item leaves the list
  labelOf?: (item: string) => string; // an item as the learner knows it
  className?: string;
  trackActivity?: boolean | 'daily';
  manualNext?: boolean; // these two: see QuizRunner
  readUnheard?: boolean;
}) {
  const { scope } = drill;
  const [params, setParams] = useSearchParams();
  const [queue, setQueue] = useState(() =>
    openQueue(drill, Number(params.get(QUEUE_PARAM) ?? 1)),
  );
  const [showResult, setShowResult] = useState(false);
  const [seconds, setSeconds] = useState<number>();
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
    const next = { ...queue, questions, answers, review: undefined };
    const ms = elapsed();
    // Nothing is kept of a finished one.
    saveQuiz(queue.session, questions, answers, queue.roundId, undefined, ms);
    setQueue(next);

    const { item } = question;
    if (item && !itemsLeft(next).has(item)) {
      saveItemReviewed(scope, item);
      setToast(({ id }) => ({
        message: t.mistakes.wordDone(labelOf(item)),
        id: id + 1,
      }));
    }
    if (answers.length < questions.length) return;
    // All answers of the queue, the repeated ones too.
    const duration = ms === undefined ? undefined : Math.round(ms / 1000);
    setSeconds(duration);
    saveMistakesTry(scope, {
      right: answers.filter((answer) => answer.right).length,
      total: answers.length,
      ...(duration !== undefined && { seconds: duration }),
    });
    announceFinished('round');
  };

  const notice = <Toast message={toast.message || undefined} id={toast.id} />;
  if (showResult) {
    const more = queue.queues > 1;
    const nextQueue = () => {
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
    };
    return (
      <>
        <QuizResult
          answers={queue.answers}
          seconds={seconds}
          heading={{ title }}
          back={{ to: back, label: backLabel }}
          resultNote={() => (more ? t.mistakes.queueDone : t.mistakes.allDone)}
        >
          {more && (
            <button
              type="button"
              className="result-action primary"
              onClick={nextQueue}
            >
              {t.mistakes.nextQueue} <WriteIcon name="arrow" />
            </button>
          )}
          <Link
            className={more ? 'result-action' : 'result-action primary'}
            to={back}
          >
            {backLabel} <WriteIcon name="arrow" />
          </Link>
        </QuizResult>
        {notice}
      </>
    );
  }
  const words = itemsOf(queue.questions).size;
  return (
    <>
      <main
        className={
          'app page-frame quiz-page mistakes-quiz' +
          (className ? ` ${className}` : '')
        }
      >
        <QuizHeader
          title={title}
          subtitle={
            <p className="mistakes-context">
              {t.mistakes.drillProgress(
                queue.number,
                queue.queues,
                words - itemsLeft(queue).size,
                words,
              )}
            </p>
          }
          closeIcon={<WriteIcon name="back" />}
          back={back}
          exitLabel={backLabel}
        />
        <p className="mistakes-review-rule">{rule}</p>
        <QuizRunner
          key={queue.roundId}
          roundId={queue.roundId}
          questions={queue.questions}
          initialAnswers={queue.answers}
          review={queue.review}
          onReview={(review) => {
            const { session, questions, answers, roundId } = queue;
            saveQuiz(
              session,
              questions,
              answers,
              roundId,
              undefined,
              elapsed(),
              review,
            );
          }}
          manualNext={manualNext}
          readUnheard={readUnheard}
          onProgress={answered}
          onComplete={() => setShowResult(true)}
        />
      </main>
      {notice}
    </>
  );
}
