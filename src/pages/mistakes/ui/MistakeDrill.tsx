import { useState, type ReactNode } from 'react';
import { Link, Navigate } from 'react-router';
import {
  getProgress,
  newRoundId,
  pendingEntries,
  saveItemReviewed,
  saveQuizAnswer,
} from '@/entities/practice/index.ts';
import type { Question } from '@/entities/exercise/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { Toast, useFocusOnMount, WriteIcon } from '@/shared/ui/index.ts';
import { QuizHeader, QuizRunner } from '@/widgets/quiz/index.ts';
import '@/shared/ui/quiz.css';
import '@/pages/mistakes/ui/mistakes.css';

// What a list of mistakes is worked through with.
type Drill<Entry, Step> = {
  scope: string;
  entries: readonly Entry[];
  itemOf: (entry: Entry) => string;
  // The types of exercise a word must pass, in order, and a new question of one of them.
  steps: readonly Step[];
  ask: (step: Step, entry: Entry) => Question | undefined;
};

// The first word waiting on the list, with its questions, or none left.
function nextWord<Entry, Step>(drill: Drill<Entry, Step>) {
  const { scope, entries, itemOf, steps, ask } = drill;
  const waiting = pendingEntries(
    getProgress().mistakes,
    scope,
    entries,
    itemOf,
  );
  const entry = waiting[0];
  if (entry === undefined) return undefined;
  return {
    entry,
    item: itemOf(entry),
    left: waiting.length,
    // Ties handwriting to this pass: without it a word written before would count at once.
    roundId: newRoundId(),
    round: steps.flatMap((step) => {
      const question = ask(step, entry);
      return question ? [{ step, question }] : [];
    }),
  };
}

function AllDone({ back }: { back: string }) {
  const heading = useFocusOnMount<HTMLHeadingElement>();
  return (
    <div className="quiz-result">
      <span className="mistakes-icon">
        <WriteIcon name="circle-check" />
      </span>
      <h2 ref={heading} tabIndex={-1}>
        {t.mistakes.allDone}
      </h2>
      <div className="quiz-result-actions">
        <Link className="btn primary" to={back}>
          {t.classMistakes}
        </Link>
      </div>
    </div>
  );
}

// '…/mistakes/drill': the list one word at a time. Each word answers every type of exercise
// in turn; a wrong answer brings the same exercise back at once. Only a word answered
// through is saved: leaving midway starts it over next time.
export default function MistakeDrill<Entry, Step>({
  title,
  back,
  trackActivity = true,
  ...drill
}: Drill<Entry, Step> & {
  title: ReactNode;
  back: string;
  trackActivity?: boolean | 'daily';
}) {
  const [word, setWord] = useState(() => nextWord(drill));
  const [done, setDone] = useState(0);
  const [toast, setToast] = useState({ message: '', id: 0 });

  if (!word && !done) return <Navigate to={back} replace />;

  const complete = () => {
    if (!word) return;
    saveItemReviewed(drill.scope, word.item);
    setToast(({ id }) => ({
      message: t.mistakes.wordDone(word.item),
      id: id + 1,
    }));
    setDone((n) => n + 1);
    setWord(nextWord(drill));
  };

  const retry = (index: number) =>
    setWord((current) => {
      const missed = current?.round[index];
      if (!current || !missed) return current;
      const question = drill.ask(missed.step, current.entry) ?? missed.question;
      return {
        ...current,
        round: [
          ...current.round.slice(0, index + 1),
          { ...missed, question },
          ...current.round.slice(index + 1),
        ],
      };
    });

  return (
    <main className="app page-frame quiz-page mistakes-quiz">
      <QuizHeader
        title={title}
        subtitle={
          word && (
            <p className="mistakes-context">
              {t.mistakes.drillProgress(done + 1, done + word.left)}
            </p>
          )
        }
        closeIcon={<WriteIcon name="back" />}
        back={back}
        exitLabel={t.classMistakes}
      />
      {word ? (
        <>
          <p className="mistakes-review-rule">{t.mistakes.drillRule}</p>
          <QuizRunner
            key={word.roundId}
            roundId={word.roundId}
            questions={word.round.map(({ question }) => question)}
            onAnswer={(question, outcome, index) => {
              saveQuizAnswer(question, undefined, outcome, trackActivity);
              if (outcome !== 'right') retry(index);
            }}
            onComplete={complete}
            onAgain={() => {}}
            onExit={() => {}}
          />
        </>
      ) : (
        <AllDone back={back} />
      )}
      <Toast message={toast.message || undefined} id={toast.id} />
    </main>
  );
}
