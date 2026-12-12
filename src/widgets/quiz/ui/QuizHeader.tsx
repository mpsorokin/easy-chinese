import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { t } from '@/shared/i18n/index.ts';
import { ThemeControl } from '@/features/toggle-theme/index.ts';

// The head of a quiz page: the close link, the title (with an optional line above it) and
// the theme switch.
export default function QuizHeader({
  title,
  back,
  exitLabel,
  subtitle,
  closeIcon = t.quizExit,
}: {
  title: ReactNode;
  back: string;
  exitLabel: string;
  subtitle?: ReactNode;
  closeIcon?: ReactNode;
}) {
  return (
    <header className="quiz-head">
      <Link className="quiz-close" to={back} aria-label={exitLabel}>
        {closeIcon}
      </Link>
      {subtitle ? (
        <div>
          {subtitle}
          <h1>{title}</h1>
        </div>
      ) : (
        <h1>{title}</h1>
      )}
      <ThemeControl />
    </header>
  );
}
