import { Link } from 'react-router';
import { t } from '@/shared/i18n/index.ts';
import { Meter } from '@/shared/ui/index.ts';
import { classJourneyPath } from '@/shared/config/index.ts';
import type { Progress } from '@/entities/practice/index.ts';
import { useClassJourney } from '@/features/journey/index.ts';
import '@/widgets/journey/ui/journeyCard.css';

export default function JourneyCard({ progress }: { progress: Progress }) {
  const { next, done, total } = useClassJourney(progress);
  const partial = next?.partial;
  if (!total) return null;
  const title = next ? t.lessonN(next.lesson) : t.classJourneyDone;

  return (
    <section className="journey-card" aria-labelledby="journey-card-title">
      <div className="journey-card-content">
        <p className="journey-card-kicker">
          {t.classJourney}
          {next?.part && ` · ${t.classJourneyPart(next.part)}`}
        </p>
        <h2 id="journey-card-title">{title}</h2>
        {next && <p className="journey-card-step">{next.title}</p>}
        {partial && (
          <div className="journey-card-progress journey-card-partial">
            <span>{t.journey.partial(partial.done, partial.total)}</span>
            <Meter value={partial.done} max={partial.total} />
          </div>
        )}
      </div>
      {next && (
        <Link className="journey-card-cta" to={next.href}>
          {partial ? t.journey.resume : t.journey.continue}{' '}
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
