import { useLayoutEffect, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ThemeControl } from '@/features/toggle-theme/index.ts';
import { accountPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { BackLink, useFocusOnMount, WriteIcon } from '@/shared/ui/index.ts';
import './resultScreen.css';

export type ResultHeading = {
  kicker?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
};

export default function ResultScreen({
  heading,
  back,
  score,
  outcome,
  stats,
  children,
}: {
  heading: ResultHeading;
  back: { to: string; label: string };
  score: number;
  outcome: ReactNode;
  stats: readonly { label: string; value: string }[];
  children: ReactNode;
}) {
  const focus = useFocusOnMount<HTMLHeadingElement>();
  // The result replaces the last question on the same route, sometimes far down the page.
  useLayoutEffect(() => {
    document.scrollingElement?.scrollTo(0, 0);
  }, []);

  return (
    <main className="page-frame quiz-result">
      <header className="result-header">
        <div className="result-toolbar">
          <BackLink to={back.to}>{back.label}</BackLink>
          <ThemeControl />
          <Link
            className="result-settings"
            to={accountPath}
            aria-label={t.account.title}
          >
            <WriteIcon name="settings" />
          </Link>
        </div>
        <div className="result-heading">
          {heading.kicker && <p className="result-kicker">{heading.kicker}</p>}
          <h1>{heading.title}</h1>
          {heading.description && (
            <div className="result-description">{heading.description}</div>
          )}
        </div>
      </header>
      <div className="result-columns">
        <section className="result-award">
          <WriteIcon name="medal" strokeWidth={1.8} />
          <h2 tabIndex={-1} ref={focus}>
            {outcome}
          </h2>
          <div
            className="result-stars"
            role="img"
            aria-label={t.classJourneyStars(score)}
          >
            {Array.from({ length: 5 }, (_, i) => (
              <WriteIcon
                key={i}
                name="star"
                className={i < score ? 'earned' : undefined}
                strokeWidth={1.6}
              />
            ))}
          </div>
        </section>
        <section className="result-details">
          <h2>{t.round.title}</h2>
          <dl className="result-stats">
            {stats.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          {children}
        </section>
      </div>
    </main>
  );
}
