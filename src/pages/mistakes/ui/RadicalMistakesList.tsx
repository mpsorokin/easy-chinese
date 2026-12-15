import { useId, useState } from 'react';
import { Link } from 'react-router';
import {
  pendingEntries,
  radicalMistakeSource,
  useProgress,
} from '@/entities/practice/index.ts';
import type { Radical, RadicalChar } from '@/entities/radical/index.ts';
import {
  radicalPath,
  radicalMistakeCardsPath,
  radicalMistakeDrillPath,
} from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { SpeakButton, WriteIcon } from '@/shared/ui/index.ts';
import { RadicalHeader } from '@/widgets/radical-header/index.ts';
import { reviewedItems } from '@/pages/mistakes/model/mistakeReview.ts';
import './radicalMistakes.css';

// The characters waiting, or (`worked`) those worked through, a row each. The worked list
// folds away; its heading is then the only thing left of it.
function ReviewList({
  chars,
  worked = false,
}: {
  chars: RadicalChar[];
  worked?: boolean;
}) {
  const [open, setOpen] = useState(true);
  const headingId = useId();
  // The count is part of the heading, so it is read out with the section's name.
  const heading = (
    <>
      {worked ? t.mistakes.worked : t.mistakes.queue}{' '}
      <span>{chars.length}</span>
    </>
  );
  return (
    <section aria-labelledby={headingId} className="radical-review">
      <h2 id={headingId}>
        {worked ? (
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {heading}
            <WriteIcon name="chevron" />
          </button>
        ) : (
          heading
        )}
      </h2>
      {open && (
        <ul className="radical-panel" role="list">
          {chars.map(({ c, py, en }) => (
            <li key={c}>
              <strong lang="zh-Hans">{c}</strong>
              <b lang="zh-Latn">{py}</b>
              <span>{en}</span>
              {worked && <WriteIcon name="circle-check" />}
              <SpeakButton className="radical-audio" text={c} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function RadicalMistakesList({ r }: { r: Radical }) {
  const { progress } = useProgress();
  const scope = radicalMistakeSource(r.id);
  // In the drill's order, with the reading and meaning taught in this radical.
  const pending = pendingEntries(progress.mistakes, scope, r.chars);
  const byChar = new Map(r.chars.map((e) => [e.c, e]));
  const worked = reviewedItems(progress.mistakes, scope).flatMap(
    ({ item }) => byChar.get(item) ?? [],
  );

  return (
    <main className="app page-frame radical-screen radical-mistakes">
      <RadicalHeader
        view="mistakes"
        radical={r}
        title={t.classMistakes}
        back={{ to: radicalPath(r.id), children: t.radicalBack }}
      >
        {pending.length > 0 && (
          <span>{t.mistakes.drillChars(pending.length)}</span>
        )}
      </RadicalHeader>
      {pending.length ? (
        <>
          <div className="radical-review-actions">
            <Link className="radical-panel" to={radicalMistakeDrillPath(r.id)}>
              <WriteIcon name="restart" />
              <span>
                <strong>{t.mistakes.drill}</strong>
                {t.mistakes.drillHint}
              </span>
              <span className="radical-btn radical-primary">
                {t.mistakes.drillStart}
                <WriteIcon name="arrow" />
              </span>
            </Link>
            <Link className="radical-panel" to={radicalMistakeCardsPath(r.id)}>
              <WriteIcon name="layers" />
              <span>
                <strong>{t.mistakes.cards}</strong>
                {t.mistakes.cardsHint}
              </span>
              <WriteIcon name="chevron" />
            </Link>
          </div>
          <ReviewList chars={pending} />
        </>
      ) : (
        <section className="radical-panel radical-review-empty">
          <WriteIcon name="circle-check" />
          <h2>{worked.length ? t.mistakes.allDone : t.mistakes.empty}</h2>
          {!worked.length && <p>{t.mistakes.drillEmpty}</p>}
          <Link to={radicalPath(r.id)} className="radical-btn radical-primary">
            {t.radicalBack}
            <WriteIcon name="arrow" />
          </Link>
        </section>
      )}
      {worked.length > 0 && <ReviewList chars={worked} worked />}
    </main>
  );
}
