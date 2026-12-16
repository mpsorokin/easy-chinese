import { HSK1_LEVEL } from '@/entities/hanzi/index.ts';
import {
  REMEMBERED_BOX,
  SectionHeading,
  type reviewForecast,
  type srsBoxes,
} from '@/widgets/stats/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { journeyReviewPath } from '@/shared/config/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';

const weekday = (day: string) =>
  new Date(`${day}T12:00`).toLocaleDateString('en', { weekday: 'short' });

// How far each quiz item has climbed the review boxes, and the reviews of the coming days.
export default function MemoryCard({
  boxes,
  forecast,
}: {
  boxes: ReturnType<typeof srsBoxes>;
  forecast: ReturnType<typeof reviewForecast>;
}) {
  const sizes = boxes.map((b) => b.words + b.chars);
  const items = sizes.reduce((a, b) => a + b, 0);
  const held = sizes.slice(REMEMBERED_BOX).reduce((a, b) => a + b, 0);
  const peak = Math.max(...forecast.map((f) => f.count), 0);
  return (
    <section
      className="study-card stats-card stats-memory"
      aria-labelledby="stats-memory"
    >
      <SectionHeading
        id="stats-memory"
        icon="layers"
        title={t.stats.memory}
        action={{
          to: journeyReviewPath(HSK1_LEVEL.id),
          label: t.stats.reviewOpen,
        }}
      />
      {items ? (
        <>
          <div
            className="stats-stack"
            role="img"
            aria-label={t.stats.memoryLabel(items, held)}
          >
            {boxes.map(
              ({ words, chars }, box) =>
                words + chars > 0 && (
                  <span
                    key={box}
                    data-box={box}
                    style={{ flexGrow: words + chars }}
                    title={t.stats.boxTitle(
                      t.stats.boxes[box] ?? '',
                      words,
                      chars,
                    )}
                  />
                ),
            )}
          </div>
          <ul className="stats-box-legend" role="list">
            {boxes.map(({ words, chars }, box) => (
              <li
                key={box}
                title={t.stats.boxTitle(t.stats.boxes[box] ?? '', words, chars)}
              >
                <span data-box={box} aria-hidden />
                {t.stats.boxes[box]}
                <b>{words + chars}</b>
              </li>
            ))}
          </ul>
          <div className="stats-forecast">
            <h3>
              <WriteIcon name="calendar" />
              {t.stats.forecast}
            </h3>
            <ol role="list">
              {forecast.map(({ day, count }, i) => (
                <li
                  key={day}
                  title={t.stats.forecastTitle(day, count)}
                  aria-label={t.stats.forecastTitle(day, count)}
                  data-current={i === 0 || undefined}
                >
                  <b aria-hidden>{count}</b>
                  <span className="stats-forecast-track" aria-hidden>
                    <span
                      style={{
                        blockSize: peak ? `${(count / peak) * 100}%` : 0,
                      }}
                    />
                  </span>
                  <small aria-hidden>
                    {i === 0 ? t.stats.todayShort : weekday(day)}
                  </small>
                </li>
              ))}
            </ol>
          </div>
        </>
      ) : (
        <p className="stats-empty">{t.stats.memoryEmpty}</p>
      )}
    </section>
  );
}
