import { Link } from 'react-router';
import { t } from '@/shared/i18n/index.ts';
import { Meter } from '@/shared/ui/index.ts';
import { classJourneyPath } from '@/shared/config/index.ts';
import type { Progress } from '@/entities/practice/index.ts';
import { useClassJourney } from '@/features/journey/index.ts';
import type { GrammarRound } from '@/widgets/journey/model/grammarRounds.ts';
import { useGrammarRound } from '@/widgets/journey/model/useGrammarRound.ts';
import '@/widgets/journey/ui/journeyCard.css';

// What to go on with: the round left last, of My Classes or of the grammar course, or the next
// step of the classes.
export default function JourneyCard({ progress }: { progress: Progress }) {
  const { next, done, total } = useClassJourney(progress);
  const round = useGrammarRound(progress);
  if (round && round.at > (next?.partial?.at ?? 0))
    return <GrammarCard round={round} />;
  if (!total) return null;
  const title = next ? next.place : t.classJourneyDone;
  const untouched = !Object.keys(progress.classPractice ?? {}).length;

  return (
    <section className="journey-card" aria-labelledby="journey-card-title">
      <div className="journey-card-content">
        <p className="journey-card-kicker">
          {t.classJourney}
          {next?.part && ` · ${t.classJourneyPart(next.part)}`}
        </p>
        <h2 id="journey-card-title">{title}</h2>
        {next && <p className="journey-card-step">{next.title}</p>}
      </div>
      {next && (
        <Link className="journey-card-cta" to={next.href}>
          {next.partial
            ? t.journey.resume
            : untouched
              ? t.journey.startLesson
              : t.journey.continue}{' '}
          <span aria-hidden>→</span>
        </Link>
      )}
      <Link
        className={next ? 'journey-card-link' : 'journey-card-cta'}
        to={classJourneyPath}
      >
        {t.journey.viewJourney} <span aria-hidden>›</span>
      </Link>
      <div className="journey-card-progress">
        <Meter value={done} max={total} />
        <span>{t.journey.stepsDone(done, total)}</span>
      </div>
    </section>
  );
}

function GrammarCard({
  round: { unitNumber, session, title, part, href, done, total },
}: {
  round: GrammarRound;
}) {
  return (
    <section
      className="journey-card journey-card-grammar"
      aria-labelledby="journey-card-title"
    >
      <div className="journey-card-content">
        <p className="journey-card-kicker">
          {t.journey.grammarUnit(t.grammar.unitN(unitNumber))}
        </p>
        <h2 id="journey-card-title">{title}</h2>
        {session !== 'boss' && (
          <p className="journey-card-step">{t.journey.part(part)}</p>
        )}
      </div>
      <Link className="journey-card-cta" to={href}>
        {t.journey.resume} <span aria-hidden>→</span>
      </Link>
      <Link className="journey-card-link" to={classJourneyPath}>
        {t.journey.classJourney} <span aria-hidden>›</span>
      </Link>
      <div className="journey-card-progress">
        <Meter value={done} max={total} />
        <span>{t.journey.question(Math.min(done + 1, total), total)}</span>
      </div>
    </section>
  );
}
