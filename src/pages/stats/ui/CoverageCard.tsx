import { HSK1_LEVEL } from '@/entities/hanzi/index.ts';
import {
  SectionHeading,
  StatsIcon,
  type charStats,
  type WordStats,
} from '@/widgets/stats/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { levelPath } from '@/shared/config/index.ts';
import { Meter } from '@/shared/ui/index.ts';

// How much of HSK 1 is covered: words known and written, characters written.
export default function CoverageCard({
  words,
  chars,
}: {
  words: WordStats;
  chars: ReturnType<typeof charStats>;
}) {
  return (
    <section
      className="study-card stats-card stats-coverage"
      aria-labelledby="stats-hsk1"
    >
      <SectionHeading
        id="stats-hsk1"
        icon="medal"
        title={t.stats.hsk1}
        action={{ to: levelPath(HSK1_LEVEL.id), label: t.stats.viewHsk1 }}
      />
      <ul className="stats-meters" role="list">
        {(
          [
            ['book', t.stats.hsk1Words, words.known, words.total],
            ['pencil', t.stats.hsk1WordsWritten, words.written, words.total],
            [
              'character',
              t.stats.hsk1Chars,
              chars.levelWritten,
              chars.levelTotal,
            ],
          ] as const
        ).map(([icon, label, value, max]) => (
          <li key={label}>
            <span className="stats-meter-label">
              <StatsIcon name={icon} />
              {label}
            </span>
            <span className="stats-meter-progress">
              <span>{t.stats.coverageValue(value, max)}</span>
              <Meter value={value} max={max} />
            </span>
            <b>{max ? Math.round((value / max) * 100) : 0}%</b>
          </li>
        ))}
      </ul>
    </section>
  );
}
