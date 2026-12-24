import type { CheckReport } from '@/features/word-checks/index.ts';
import { t } from '@/shared/i18n/index.ts';

const percent = (part: number, all: number) =>
  all ? t.stats.accuracyValue(Math.round((part / all) * 100)) : t.stats.none;

type Figure = { label: string; value: string | number };

// Figures side by side, as on the statistics page.
export const Figures = ({ figures }: { figures: readonly Figure[] }) => (
  <dl className="checks-figures">
    {figures.map(({ label, value }) => (
      <div key={label}>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
    ))}
  </dl>
);

// The figures of one check or of a whole stage; `more` come first.
export default function ReportFigures({
  report: { words, missed, right, answers, seconds },
  more = [],
}: {
  report: CheckReport;
  more?: readonly Figure[];
}) {
  const figures = [
    ...more,
    { label: t.stats.accuracy, value: percent(right, answers) },
    { label: t.checks.missed, value: t.checks.outOf(missed, words) },
    {
      label: t.checks.firstTime,
      value: answers ? percent(words - missed, words) : t.stats.none,
    },
    {
      label: t.stats.time,
      value: seconds ? t.stats.timeValue(seconds) : t.stats.none,
    },
  ];
  return <Figures figures={figures} />;
}
