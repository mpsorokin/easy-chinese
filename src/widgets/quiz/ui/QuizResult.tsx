import type { ReactNode } from 'react';
import {
  quizGrade,
  quizStars,
  type Grade,
  type QuizAnswer,
} from '@/entities/practice/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { formatDuration } from '@/shared/lib/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import ResultScreen, { type ResultHeading } from './ResultScreen.tsx';

export default function QuizResult({
  answers,
  seconds,
  heading,
  back,
  resultNote,
  children,
}: {
  answers: readonly QuizAnswer[];
  seconds: number | undefined;
  heading: ResultHeading;
  back: { to: string; label: string };
  resultNote?: (right: number, total: number, grade: Grade) => ReactNode;
  children: ReactNode;
}) {
  const total = answers.length;
  const mistakes = answers.filter((a) => !a.right);
  const right = total - mistakes.length;
  const score = quizStars(right, total);
  return (
    <ResultScreen
      heading={heading}
      back={back}
      score={score}
      outcome={
        resultNote?.(right, total, quizGrade(right, total)) ?? t.quizDone(score)
      }
      stats={[
        { label: t.round.correct, value: t.quizScore(right, total) },
        {
          label: t.round.accuracy,
          value: `${Math.round((100 * right) / total)}%`,
        },
        {
          label: t.round.time,
          value:
            seconds === undefined
              ? '—'
              : formatDuration(seconds).replace(/^0/, ''),
        },
      ]}
    >
      {children}
      {mistakes.length > 0 && (
        <details className="quiz-mistakes">
          <summary>
            {t.quizMistakes} ({mistakes.length})
            <WriteIcon name="chevron" />
          </summary>
          <ul>
            {mistakes.map((a, k) => (
              <li key={k}>
                {a.skipped ? `${t.quizSkipped} · ` : ''}
                {a.reveal}
                {a.given && (
                  <span className="quiz-mistake-given">
                    {t.quizText.given} <span lang="zh-Hans">{a.given}</span>
                  </span>
                )}
                {a.note && <span className="quiz-mistake-note">{a.note}</span>}
              </li>
            ))}
          </ul>
        </details>
      )}
    </ResultScreen>
  );
}
