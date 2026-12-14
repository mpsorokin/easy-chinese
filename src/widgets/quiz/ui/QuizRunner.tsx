import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { Question } from '@/entities/practice/index.ts';
import { OPTIONS, quizGrade, quizStars } from '@/entities/practice/index.ts';
import type { Grade, RoundResult } from '@/entities/practice/index.ts';
import { Meter } from '@/shared/ui/index.ts';
import { stars, t } from '@/shared/i18n/index.ts';
import type { QuizAnswer } from '@/entities/practice/index.ts';
import ChoiceQuestion from '@/widgets/quiz/ui/ChoiceQuestion.tsx';
import BuildQuestion from '@/widgets/quiz/ui/BuildQuestion.tsx';
import WriteWordQuestion from '@/widgets/quiz/ui/WriteWordQuestion.tsx';
import '@/shared/ui/quiz.css';

// By default a right answer moves on after this delay.
export const AUTO_NEXT_MS = 700;
export const SKIP_REVEAL_MS = 4_000;

type Answer = QuizAnswer;

// Runs a list of questions one by one, then shows the score as 0 to 5 stars.
// onAnswer is called for every answer; onFinish once, when the last question is answered,
// with the grade (1 to 3), the stars and the right answers out of all.
// `resultNote` adds a line to the result screen (e.g. the XP earned). A saved round resumes
// from `initialAnswers`; `onProgress` gets all answers so far after each one.
export default function QuizRunner({
  questions,
  roundId,
  initialAnswers = [],
  pendingReveal,
  onProgress,
  onFinish,
  onAnswer,
  onAgain,
  onExit,
  exitLabel = t.quizToLesson,
  resultNote,
  manualNext = false,
  canAddToMistakes = false,
  onRevealComplete,
}: {
  questions: Question[];
  roundId?: string;
  initialAnswers?: Answer[];
  pendingReveal?: true;
  onProgress?: (answers: Answer[]) => void;
  onFinish?: (grade: Grade, stars: number, result: RoundResult) => void;
  onAnswer?: (
    q: Question,
    outcome: 'right' | 'wrong' | 'skipped',
    index: number,
  ) => void;
  onAgain: () => void;
  onExit: () => void;
  exitLabel?: string;
  resultNote?: (right: number, total: number, grade: Grade) => ReactNode;
  manualNext?: boolean;
  canAddToMistakes?: boolean;
  onRevealComplete?: (answers: Answer[]) => void;
}) {
  const [i, setI] = useState(initialAnswers.length - (pendingReveal ? 1 : 0));
  const submitted = useRef(initialAnswers.length);
  const advanced = useRef(-1);
  const [answers, setAnswers] = useState<Answer[]>(initialAnswers);
  const q = questions[i];
  const answered = answers.length > i;
  const current = answers[i];

  const answer = (right: boolean, skipped?: true) => {
    if (!q || submitted.current > i) return;
    submitted.current = i + 1;
    const next: Answer[] = [
      ...answers,
      {
        right,
        reveal: q.reveal,
        ...(skipped && { skipped }),
      },
    ];
    setAnswers(next);
    onAnswer?.(q, skipped ? 'skipped' : right ? 'right' : 'wrong', i);
    onProgress?.(next);
    if (next.length === questions.length) {
      const right = next.filter((a) => a.right).length;
      onFinish?.(quizGrade(right, next.length), quizStars(right, next.length), {
        right,
        total: next.length,
      });
    }
    // A write question has its own Next button: skip the feedback row.
    if (q.kind === 'write') setI(next.length);
  };
  const goNext = useCallback(() => {
    if (advanced.current >= i) return;
    advanced.current = i;
    if (current?.skipped) onRevealComplete?.(answers);
    setI(i + 1);
  }, [i, current, onRevealComplete, answers]);

  useEffect(() => {
    if (!current?.skipped && (manualNext || !current?.right)) return;
    const id = setTimeout(
      goNext,
      current?.skipped ? SKIP_REVEAL_MS : AUTO_NEXT_MS,
    );
    return () => clearTimeout(id);
  }, [current, manualNext, goNext]);

  if (!q) {
    const right = answers.filter((a) => a.right).length;
    const grade = quizGrade(right, Math.max(1, answers.length));
    const score = quizStars(right, answers.length);
    const mistakes = answers.filter((a) => !a.right);
    return (
      <div className="quiz-result">
        <div className="quiz-result-stars">{stars(score, 5)}</div>
        <h2>{t.quizDone(score)}</h2>
        <p>{t.quizScore(right, answers.length)}</p>
        {resultNote && (
          <p className="quiz-result-note">
            {resultNote(right, answers.length, grade)}
          </p>
        )}
        {mistakes.length > 0 && (
          <div className="quiz-mistakes">
            <h3 className="label">{t.quizMistakes}</h3>
            <ul>
              {mistakes.map((a, k) => (
                <li key={k}>
                  {a.skipped ? `${t.quizSkipped} · ` : ''}
                  {a.reveal}
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="quiz-result-actions">
          <button className="btn" onClick={onAgain}>
            {t.again}
          </button>
          <button className="btn primary" onClick={onExit}>
            {exitLabel}
          </button>
        </div>
      </div>
    );
  }

  const listening =
    q.kind === 'choice' && q.mode === 'listenOnly' ? q : undefined;

  return (
    <div className="quiz">
      <div className="quiz-top">
        <Meter value={i + 1} max={questions.length} />
        <span>{t.stepOfTotal(i + 1, questions.length)}</span>
      </div>

      {q.kind === 'choice' ? (
        <ChoiceQuestion key={i} q={q} answered={answered} onAnswer={answer} />
      ) : q.kind === 'build' ? (
        <BuildQuestion key={i} q={q} onAnswer={answer} />
      ) : (
        <WriteWordQuestion
          key={i}
          q={q}
          round={roundId ? `${roundId}:${i}` : undefined}
          mode={q.mode}
          onAnswer={answer}
        />
      )}

      {canAddToMistakes &&
        q.kind === 'choice' &&
        q.options.length === OPTIONS &&
        !current && (
          <button
            type="button"
            className="btn quiz-add-mistakes"
            onClick={() => answer(false, true)}
          >
            {t.classAddToMistakes}
          </button>
        )}

      <div
        className={
          'quiz-feedback' +
          (current
            ? current.skipped
              ? ' skipped'
              : current.right
                ? ' ok'
                : ' err'
            : '')
        }
        role="status"
      >
        {current && (
          <>
            <b>
              {current.skipped
                ? t.classAddedToMistakes
                : current.right
                  ? t.quizRight
                  : t.quizWrong}
            </b>
            {listening ? (
              <span className="quiz-listening-reveal">
                <strong lang="zh-Hans">{listening.prompt}</strong>
                {listening.hint && (
                  <span lang="zh-Latn-pinyin">{listening.hint}</span>
                )}
                <span lang="en">{listening.options[listening.answer]}</span>
              </span>
            ) : (
              <span>{current.reveal}</span>
            )}
          </>
        )}
      </div>

      {current && (manualNext || !current.right) && (
        <button className="btn primary" onClick={goNext}>
          {t.nextArrow}
        </button>
      )}
    </div>
  );
}
