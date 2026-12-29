import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { t } from '@/shared/i18n/index.ts';
import { ThemeControl } from '@/features/toggle-theme/index.ts';

// The head of a quiz page: the close link, the title (with an optional line above it),
// the reset button (once the round has answers) and the theme switch.
export default function QuizHeader({
  title,
  back,
  backState,
  exitLabel,
  subtitle,
  closeIcon = t.quizExit,
  onReset,
}: {
  title?: ReactNode;
  back: string;
  backState?: unknown; // the history state of the page it returns to
  exitLabel: string;
  subtitle?: ReactNode;
  closeIcon?: ReactNode;
  onReset?: () => void;
}) {
  return (
    <header className="quiz-head">
      <Link
        className="quiz-close"
        to={back}
        state={backState}
        aria-label={exitLabel}
      >
        {closeIcon}
      </Link>
      {subtitle ? (
        <div>
          {subtitle}
          {title && <h1>{title}</h1>}
        </div>
      ) : (
        title && <h1>{title}</h1>
      )}
      {onReset && (
        <button
          type="button"
          className="quiz-reset"
          aria-label={t.quizReset}
          title={t.quizReset}
          onClick={() => {
            if (window.confirm(t.quizResetConfirm)) onReset();
          }}
        >
          ↺
        </button>
      )}
      <ThemeControl />
    </header>
  );
}
