import { Link } from 'react-router';
import { pendingEntries, useProgress } from '@/entities/practice/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import { withJourney } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import type { MistakesScope } from '@/pages/mistakes/ui/Mistakes.tsx';
import '@/pages/mistakes/ui/mistakes.css';

// The words waiting in one scope, and the link to work through them.
export default function MistakesList({ scope }: { scope: MistakesScope }) {
  const { path, source, words, back, context, contextLang } = scope;
  const { progress } = useProgress();
  const waiting = pendingEntries(
    progress.mistakes,
    source,
    words,
    ({ w }) => w,
  );

  return (
    <main className="app page-frame mistakes-page">
      <PageToolbar back={back} />
      <header className="mistakes-heading">
        <p className="mistakes-context" lang={contextLang}>
          {context}
        </p>
        <h1>{t.classMistakes}</h1>
        {waiting.length > 0 && (
          <p className="mistakes-meta">{t.mistakes.total(waiting.length)}</p>
        )}
      </header>

      {waiting.length > 0 ? (
        <>
          <Link
            className="mistakes-drill"
            to={withJourney(`${path}/drill`, scope.journey)}
          >
            <span className="mistakes-drill-title">
              <span className="mistakes-icon">
                <WriteIcon name="restart" />
              </span>
              <span>
                <strong>{t.mistakes.drill}</strong>
                <span className="mistakes-meta">{t.mistakes.drillHint}</span>
              </span>
            </span>
            <span className="mistakes-start">
              {t.mistakes.drillStart}
              <WriteIcon name="arrow" />
            </span>
          </Link>
          <section
            className="mistakes-section"
            aria-labelledby="mistakes-queue-title"
          >
            <h2 id="mistakes-queue-title">{t.mistakes.queue}</h2>
            <ul className="mistakes-list" role="list">
              {waiting.map(({ w, py, en }) => (
                <li key={w}>
                  <div className="mistakes-reading">
                    <strong lang="zh-Hans">{w}</strong>
                    <span lang="zh-Latn-pinyin">{py}</span>
                  </div>
                  <span className="mistakes-meta" lang="en">
                    {en}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : (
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
