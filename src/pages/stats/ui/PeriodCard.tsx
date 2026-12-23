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
import { dayTime, periodLabel } from '@/pages/stats/model/period.ts';
import { useActivityPrint } from '@/pages/stats/model/useActivityPrint.ts';
import { DAYS_PAGE, type StatsView } from '@/pages/stats/model/useStatsView.ts';
import ActivityRow from '@/pages/stats/ui/ActivityRow.tsx';
import DayGroup from '@/pages/stats/ui/DayGroup.tsx';
import { SectionHeading, Stat } from '@/pages/stats/ui/StatsParts.tsx';
import { t } from '@/shared/i18n/index.ts';
import { formatDay } from '@/shared/lib/index.ts';
import { PdfDialog } from '@/shared/pdf/index.ts';
import { ConfirmDialog, Toast, WriteIcon } from '@/shared/ui/index.ts';

// What the delete dialog asks about.
type Deletion = { ids: string[]; question: string; dayOnly: boolean };

// The activities of the chosen period: their totals, Print, and the list by day. Deleting is
// behind Edit, as it takes results away.
export default function PeriodCard({
  progress,
  view: { period, shown, toggled },
  today,
  activities,
  onShowMore,
  onToggleDay,
}: {
  progress: Progress;
  view: StatsView;
  today: string;
  activities: readonly Activity[]; // the latest first
  onShowMore: () => void;
  onToggleDay: (day: string, open: boolean) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [deletion, setDeletion] = useState<Deletion>();
  const [failed, setFailed] = useState(false);
  const [toast, setToast] = useState({ message: '', id: 0 });
  const printing = useActivityPrint();

  const label = periodLabel(period);
  const summary = activitySummary(activities);
  const days = [...byDay(activities)];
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
              className="stats-pill"
              onClick={() => setEditing(!editing)}
            >
              <WriteIcon name={editing ? 'check' : 'pencil'} />
              {editing ? t.stats.editDone : t.stats.edit}
            </button>
            {editing && (
              <button
                type="button"
                className="stats-pill"
                onClick={() => ask(activities, t.stats.deletePeriod(label))}
              >
                <WriteIcon name="trash" />
                {t.stats.deleteAll}
              </button>
            )}
          </div>

          <div className="stats-log">
            {days.slice(0, shown).map(([day, list]) => (
              <DayGroup
                key={day}
                day={day}
                activities={list}
                open={toggled[day] ?? (day === today || days.length === 1)}
                onToggle={(open) => onToggleDay(day, open)}
              >
                {list.map((activity) => {
                  const name = nameOf(activity);
                  return (
                    <ActivityRow
                      key={activity.id}
                      activity={activity}
                      name={name}
                      onDelete={
                        editing
                          ? () =>
                              ask(
                                [activity],
                                `${name.title} · ${name.place} · ${formatDay(dayTime(day))}`,
                              )
                          : undefined
                      }
                    />
                  );
                })}
              </DayGroup>
            ))}
          </div>
          {days.length > shown && (
            <button type="button" className="stats-pill" onClick={onShowMore}>
              {t.stats.showMore(Math.min(DAYS_PAGE, days.length - shown))}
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
