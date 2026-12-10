import { classHskCoverage } from '@/entities/class-lesson/index.ts';
import { t } from '@/shared/i18n/index.ts';

// The lessons never change while the app runs, so the counts are taken once.
const coverage = classHskCoverage();

export default function ClassHskCoverage() {
  return (
    <dl className="class-hsk" role="group" aria-label={t.classHsk.label}>
      <div className="class-hsk-tile">
        <dt>{t.classHsk.words}</dt>
        <dd className="class-hsk-count">{coverage.words}</dd>
      </div>
      {coverage.levels.map(({ id, found, total }) => (
        <div className="class-hsk-tile" key={id}>
          <dt>{t.classHsk.level(id)}</dt>
          <dd className="class-hsk-count">
            <span className="visually-hidden">
              {t.classHsk.coverage(found, total, id)}
            </span>
            <span aria-hidden="true">
              {found}
              <span className="class-hsk-total"> / {total}</span>
            </span>
          </dd>
          <dd className="class-hsk-bar" aria-hidden="true">
            <span style={{ width: `${(found / total) * 100}%` }} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
