import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { quizGrade, quizStars } from '@/entities/practice/index.ts';
import type { Grade, QuizAnswer } from '@/entities/practice/index.ts';
import { stars, t } from '@/shared/i18n/index.ts';

// The end of a round: stars, score, the questions missed, and Again / exit.
// Its heading takes focus, so keyboard and screen-reader users land on the result.
export default function QuizResult({
  answers,
  resultNote,
  exitLabel,
  onAgain,
  onExit,
}: {
  answers: QuizAnswer[];
  resultNote?: (right: number, total: number, grade: Grade) => ReactNode;
  exitLabel: string;
  onAgain: () => void;
  onExit: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);

  const right = answers.filter((a) => a.right).length;
  const grade = quizGrade(right, Math.max(1, answers.length));
  const score = quizStars(right, answers.length);
  const mistakes = answers.filter((a) => !a.right);
  return (
    <div className="quiz-result">
      <div className="quiz-result-stars">{stars(score, 5)}</div>
      <h2 ref={heading} tabIndex={-1}>
        {t.quizDone(score)}
      </h2>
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
