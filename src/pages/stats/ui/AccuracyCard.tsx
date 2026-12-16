import {
  SectionHeading,
  StatsIcon,
  type mistakesByFormat,
  type practiceAccuracy,
} from '@/widgets/stats/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { Meter, WriteIcon } from '@/shared/ui/index.ts';

const percent = (x: number) => Math.round(x * 100);

// Accuracy over the class rounds kept, and the mistakes still to review by kind.
export default function AccuracyCard({
  accuracy,
  mistakes,
}: {
  accuracy: ReturnType<typeof practiceAccuracy>;
  mistakes: ReturnType<typeof mistakesByFormat>;
}) {
  const top = mistakes[0]?.count ?? 0;
  const trend =
    accuracy.trend === undefined ? undefined : percent(accuracy.trend);
  return (
    <section
      className="study-card stats-card stats-accuracy"
      aria-labelledby="stats-accuracy"
    >
      <SectionHeading
        id="stats-accuracy"
        icon="target"
        title={t.stats.accuracy}
      />
      {accuracy.accuracy === undefined ? (
        <p className="stats-empty">{t.stats.accuracyEmpty}</p>
      ) : (
        <div className="stats-accuracy-hero">
          <b>{t.stats.accuracyValue(percent(accuracy.accuracy))}</b>
          <span>
            {t.stats.accuracyRounds(accuracy.rounds)}
            {trend !== undefined && (
              <span className="stats-trend-note" data-up={trend >= 0}>
                <WriteIcon name="arrow" />
                {t.stats.accuracyTrend(trend)}
              </span>
            )}
          </span>
        </div>
      )}
      <h3 className="stats-subheading">
        <WriteIcon name="bolt" />
        {t.stats.openMistakes}
      </h3>
      {top ? (
        <ul className="stats-meters" role="list">
          {mistakes.map(({ format, count }, i) => (
            <li key={format}>
              <span className="stats-meter-label">
                <StatsIcon name={i === 0 ? 'bolt' : 'target'} />
                {t.stats.formats[format]}
                {i === 0 && mistakes.length > 1 && (
                  <em className="stats-badge">{t.stats.weakest}</em>
                )}
              </span>
              <span className="stats-meter-progress">
                <Meter value={count} max={top} />
              </span>
              <b>{count}</b>
            </li>
          ))}
        </ul>
      ) : (
        <p className="stats-empty">{t.stats.mistakesEmpty}</p>
      )}
    </section>
  );
}
