import { useState } from 'react';
import {
  deleteActivities,
  type Activity,
  type Progress,
} from '@/entities/practice/index.ts';
import {
  activityNamer,
  activitySummary,
  byDay,
} from '@/pages/stats/model/activityLog.ts';
import {
  dayTime,
  periodLabel,
  type PeriodState,
} from '@/pages/stats/model/period.ts';
import { useActivityPrint } from '@/pages/stats/model/useActivityPrint.ts';
import ActivityRow from '@/pages/stats/ui/ActivityRow.tsx';
import { SectionHeading, Stat } from '@/pages/stats/ui/StatsParts.tsx';
import { t } from '@/shared/i18n/index.ts';
import { formatDay } from '@/shared/lib/index.ts';
import { PdfDialog } from '@/shared/pdf/index.ts';
import { ConfirmDialog, Toast, WriteIcon } from '@/shared/ui/index.ts';

const PAGE = 20;

// What the delete dialog asks about.
type Deletion = { ids: string[]; question: string; dayOnly: boolean };

// The activities of the chosen period: their totals, the list, Print and Delete.
export default function PeriodCard({
  progress,
  period,
  activities,
}: {
  progress: Progress;
  period: PeriodState;
  activities: readonly Activity[]; // the latest first
}) {
  const [shown, setShown] = useState(PAGE);
  const [deletion, setDeletion] = useState<Deletion>();
  const [failed, setFailed] = useState(false);
  const [toast, setToast] = useState({ message: '', id: 0 });
  const printing = useActivityPrint();

  const label = periodLabel(period);
  const summary = activitySummary(activities);
  const nameOf = activityNamer(progress);
  const isDayOnly = ({ kind }: Activity) => kind === 'day';
  const ask = (list: readonly Activity[], question: string) => {
    setFailed(false);
    setDeletion({
      ids: list.map(({ id }) => id),
      question,
      dayOnly: list.every(isDayOnly),
    });
  };
  const remove = ({ ids }: Deletion) => {
    if (!deleteActivities(ids)) {
      setFailed(true);
      return;
    }
    setDeletion(undefined);
    setToast(({ id }) => ({
      message: t.stats.deleted(ids.length),
      id: id + 1,
    }));
  };

  return (
    <section
      className="study-card stats-card stats-period"
      aria-labelledby="stats-period"
    >
      <SectionHeading id="stats-period" icon="clock" title={label} />
      {activities.length === 0 ? (
        <div className="stats-empty">
          <p>{t.stats.empty}</p>
          <p className="stats-note">{t.stats.emptyHint}</p>
        </div>
      ) : (
        <>
          <dl className="stats-figures">
            <Stat label={t.stats.activities} value={summary.activities} />
            <Stat
              label={t.stats.time}
              value={
                summary.seconds
                  ? t.stats.timeValue(summary.seconds)
                  : t.stats.none
              }
            />
            <Stat
              label={t.stats.accuracy}
              value={
                summary.accuracy === undefined
                  ? t.stats.none
                  : t.stats.accuracyValue(Math.round(100 * summary.accuracy))
              }
            />
          </dl>

          <div className="stats-actions">
            <button
              type="button"
              className="accent-pill"
              onClick={() =>
                printing.open({
                  progress,
                  activities,
                  period: label,
                  from: period.from,
                  to: period.to,
                })
              }
            >
              <WriteIcon name="printer" />
              {t.stats.print}
            </button>
            <button
              type="button"
              className="stats-delete-all"
              onClick={() => ask(activities, t.stats.deletePeriod(label))}
            >
              <WriteIcon name="trash" />
              {t.stats.deleteAll}
            </button>
          </div>

          {[...byDay(activities.slice(0, shown))].map(([day, list]) => (
            <div key={day} className="stats-day">
              <h3>{formatDay(dayTime(day))}</h3>
              <ul role="list">
                {list.map((activity) => {
                  const name = nameOf(activity);
                  return (
                    <ActivityRow
                      key={activity.id}
                      activity={activity}
                      name={name}
                      onDelete={() =>
                        ask(
                          [activity],
                          `${name.title} · ${name.place} · ${formatDay(dayTime(day))}`,
                        )
                      }
                    />
                  );
                })}
              </ul>
            </div>
          ))}
          {activities.length > shown && (
            <button
              type="button"
              className="stats-more"
              onClick={() => setShown(shown + PAGE)}
            >
              {t.stats.showMore(Math.min(PAGE, activities.length - shown))}
            </button>
          )}
        </>
      )}

      {deletion && (
        <ConfirmDialog
          icon="trash"
          title={t.stats.deleteTitle(deletion.ids.length)}
          question={deletion.question}
          hint={deletion.dayOnly ? t.stats.deleteDayHint : t.stats.deleteHint}
          confirmLabel={t.stats.delete}
          onConfirm={() => remove(deletion)}
          onClose={() => setDeletion(undefined)}
        >
          {failed && (
            <p className="confirm-message confirm-error" role="alert">
              {t.stats.deleteFailed}
            </p>
          )}
        </ConfirmDialog>
      )}
      {printing.target && (
        <PdfDialog
          title={t.stats.printTitle}
          kind="report"
          name={t.stats.pdf.heading}
          detail={t.stats.printQuestion(
            printing.target.period,
            printing.target.activities.length,
          )}
          state={printing.state}
          onConfirm={(audience) => void printing.print(audience)}
          onClose={printing.close}
        >
          <p>{t.stats.printHint}</p>
        </PdfDialog>
      )}
      <Toast {...toast} />
    </section>
  );
}
