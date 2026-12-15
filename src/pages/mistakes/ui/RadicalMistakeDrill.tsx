import { useEffect, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router';
import {
  getProgress,
  pendingItems,
  radicalMistakeSource,
  saveItemReviewed,
  saveQuizAnswer,
} from '@/entities/practice/index.ts';
import type { Radical } from '@/entities/radical/index.ts';
import { radicalMistakesPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { Toast, WriteIcon } from '@/shared/ui/index.ts';
import { QuizHeader, QuizRunner } from '@/widgets/quiz/index.ts';
import {
  stepQuestion,
  wordQuestions,
} from '@/pages/mistakes/model/radicalDrill.ts';
import '@/shared/ui/quiz.css';
import '@/pages/mistakes/ui/mistakes.css';

// The first character of the radical's pile, with its questions, or none left.
function nextWord(r: Radical) {
  const chars = pendingItems(
    getProgress().mistakes,
    radicalMistakeSource(r.id),
  ).flatMap((item) => r.chars.filter(({ c }) => c === item));
  const entry = chars[0];
  return (
    entry && { entry, left: chars.length, questions: wordQuestions(entry, r) }
  );
}

function AllDone({ back }: { back: string }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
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

// '/radicals/<id>/mistakes/drill': the pile one character at a time. Each character
// answers every exercise in turn; a wrong answer brings the same exercise back at once.
// Only a character answered through is saved: leaving midway starts it over next time.
export default function RadicalMistakeDrill({ r }: { r: Radical }) {
  const back = radicalMistakesPath(r.id);
  const [word, setWord] = useState(() => nextWord(r));
  const [done, setDone] = useState(0);
  const [toast, setToast] = useState({ message: '', id: 0 });

  if (!word && !done) return <Navigate to={back} replace />;

  const complete = () => {
    if (!word) return;
    saveItemReviewed(radicalMistakeSource(r.id), word.entry.c);
    setToast(({ id }) => ({
      message: t.mistakes.wordDone(word.entry.c),
      id: id + 1,
    }));
    setDone((n) => n + 1);
    setWord(nextWord(r));
  };

  const retry = (index: number) =>
    setWord(
      (current) =>
        current && {
          ...current,
          questions: [
            ...current.questions.slice(0, index + 1),
            stepQuestion(current.questions[index]!.step, current.entry, r),
            ...current.questions.slice(index + 1),
          ],
        },
    );

  return (
    <main className="app page-frame quiz-page mistakes-quiz">
      <QuizHeader
        title={`${t.radicalLabel} ${r.form} · ${t.mistakes.drill}`}
        subtitle={
          word && (
            <p className="mistakes-context">
              <span lang="zh-Hans">{word.entry.c}</span> ·{' '}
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
            key={`${word.entry.c}:${done}`}
            questions={word.questions}
            onAnswer={(question, outcome, index) => {
              saveQuizAnswer(
                question,
                `drill-${r.id}:${index}`,
                undefined,
                outcome,
                true,
              );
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
