import { useState } from 'react';
import { Link } from 'react-router';
import {
  loadSessions,
  mistakesSessions,
  pendingEntries,
  useProgress,
} from '@/entities/practice/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import { mistakesQueuePath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import { PrintResultsButton } from '@/widgets/class-results/index.ts';
import { splitQueues } from '@/pages/mistakes/model/queue.ts';
import type { MistakesScope } from '@/pages/mistakes/ui/Mistakes.tsx';
import '@/pages/mistakes/ui/mistakes.css';

// The words waiting in one scope, by queue, a link to work through each queue and, for a class
// or boss, Print results.
export default function MistakesList({ scope }: { scope: MistakesScope }) {
  const { path, source, words, back, context, contextLang, results } = scope;
  const { progress } = useProgress();
  const waiting = pendingEntries(
    progress.mistakes,
    source,
    words,
    ({ w }) => w,
  );
  const [saved] = useState(() => mistakesSessions(loadSessions().quiz, source));
  const queues = splitQueues(waiting, ({ w }) => w, saved);
  const several = queues.length > 1;
  const queuePath = (n: number) => mistakesQueuePath(path, n, scope.journey);
  const drillTitle = (
    <span className="mistakes-drill-title">
      <span className="mistakes-icon">
        <WriteIcon name="restart" />
      </span>
      <span>
        <strong>{t.mistakes.drill}</strong>
        <span className="mistakes-meta">{t.mistakes.drillHint}</span>
      </span>
    </span>
  );
  const start = (queue: (typeof queues)[number] | undefined) => (
    <span className="mistakes-start">
      {queue?.saved ? t.mistakes.drillResume : t.mistakes.drillStart}
      <WriteIcon name="arrow" />
    </span>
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
          {several ? (
            <div className="mistakes-drill">{drillTitle}</div>
          ) : (
            <Link className="mistakes-drill" to={queuePath(1)}>
              {drillTitle}
              {start(queues[0])}
            </Link>
          )}
          {queues.map((queue, i) => (
            <section
              key={i}
              className="mistakes-section"
              aria-labelledby={`mistakes-queue-${i}`}
            >
              <div className="mistakes-queue-head">
                <h2 id={`mistakes-queue-${i}`}>
                  {several ? t.mistakes.queueN(i + 1) : t.mistakes.queue}
                </h2>
                {several && (
                  <Link
                    className="mistakes-queue-start"
                    to={queuePath(i + 1)}
                    aria-describedby={`mistakes-queue-${i}`}
                  >
                    {start(queue)}
                  </Link>
                )}
              </div>
              <ul className="mistakes-list" role="list">
                {queue.entries.map(({ w, py, en }) => (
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
          ))}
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
      {results && <PrintResultsButton {...results} />}
    </main>
  );
}
