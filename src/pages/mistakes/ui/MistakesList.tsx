import { useMemo } from 'react';
import { Link } from 'react-router';
import { loadSessions, useProgress } from '@/entities/practice/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import { withJourney } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import {
  reviewRounds,
  reviewSummary,
} from '@/pages/mistakes/model/mistakeReview.ts';
import type { MistakesScope } from '@/pages/mistakes/ui/Mistakes.tsx';
import '@/pages/mistakes/ui/mistakes.css';

const formatIcons = {
  mixed: 'restart',
  meaning: 'book',
  listening: 'volume',
  word: 'layers',
  writing: 'brush',
  sentence: 'layers',
} as const;

// The mistakes waiting in one scope: the review rounds to start or resume, and the queue.
export default function MistakesList({ scope }: { scope: MistakesScope }) {
  const { path, session, source, back, context, contextLang } = scope;
  const { progress } = useProgress();
  const { rows, counts } = useMemo(
    () => reviewSummary(progress.mistakes, source),
    [progress.mistakes, source],
  );
  const rounds = reviewRounds(
    counts,
    loadSessions().quiz,
    session,
    progress.mistakes,
  );
  const mixed = rounds.find(({ mode }) => mode === 'mixed');
  const formats = rounds.filter(({ mode }) => mode !== 'mixed');
  const total = rows.reduce((sum, { count }) => sum + count, 0);

  return (
    <main className="app page-frame mistakes-page">
      <PageToolbar back={back} />
      <header className="mistakes-heading">
        <p className="mistakes-context" lang={contextLang}>
          {context}
        </p>
        <h1>{t.classMistakes}</h1>
        {total > 0 && (
          <p className="mistakes-meta">{t.mistakes.total(total)}</p>
        )}
      </header>

      {mixed && (
        <Link
          className="mistakes-mixed"
          to={withJourney(`${path}/mixed`, scope.journey)}
        >
          <span className="mistakes-mixed-title">
            <span className="mistakes-icon">
              <WriteIcon name={formatIcons.mixed} />
            </span>
            <span>
              <strong>{t.mistakes.modes.mixed}</strong>
              <span className="mistakes-meta">
                {t.mistakes.questions(mixed.count)}
              </span>
            </span>
          </span>
          <span className="mistakes-start">
            {mixed.saved ? t.mistakes.resume : t.mistakes.start}
            <WriteIcon name="arrow" />
          </span>
        </Link>
      )}

      {formats.length > 0 && (
        <section
          className="mistakes-section"
          aria-labelledby="mistakes-formats-title"
        >
          <h2 id="mistakes-formats-title">{t.mistakes.formats}</h2>
          <div className="mistakes-modes">
            {formats.map(({ mode, count, saved }) => (
              <Link
                key={mode}
                className="mistakes-mode"
                to={withJourney(`${path}/${mode}`, scope.journey)}
              >
                <span className="mistakes-icon">
                  <WriteIcon name={formatIcons[mode]} />
                </span>
                <span>
                  <strong>{t.mistakes.modes[mode]}</strong>
                  <span className="mistakes-meta">
                    {saved ? t.mistakes.resume : t.mistakes.questions(count)}
                  </span>
                </span>
                <WriteIcon className="mistakes-mode-chevron" name="chevron" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {rows.length > 0 && (
        <section
          className="mistakes-section"
          aria-labelledby="mistakes-queue-title"
        >
          <h2 id="mistakes-queue-title">{t.mistakes.queue}</h2>
          <ul className="mistakes-list" role="list">
            {rows.map(({ item, count, pinyin, meaning }) => (
              <li key={item}>
                <div className="mistakes-entry">
                  <div className="mistakes-reading">
                    <strong lang="zh-Hans">{item}</strong>
                    {pinyin && <span lang="zh-Latn-pinyin">{pinyin}</span>}
                  </div>
                  {meaning && (
                    <span className="mistakes-meta" lang="en">
                      {meaning}
                    </span>
                  )}
                </div>
                <span className="mistakes-count">
                  {t.mistakes.pending(count)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!rows.length && (
        <section className="mistakes-empty">
          <span className="mistakes-icon">
            <WriteIcon name="circle-check" />
          </span>
          <h2>{t.mistakes.empty}</h2>
          <p className="mistakes-meta">{t.mistakes.emptyHint}</p>
        </section>
      )}
    </main>
  );
}
