import { Link } from 'react-router';
import type { Activity } from '@/entities/practice/index.ts';
import type { ActivityName } from '@/pages/stats/model/activityLog.ts';
import { stars, t } from '@/shared/i18n/index.ts';
import { formatDuration, formatTime } from '@/shared/lib/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';

// One activity of the list: what it was, where, when and how it went. Its Delete shows only
// while the list is edited.
export default function ActivityRow({
  activity,
  name,
  onDelete,
}: {
  activity: Activity;
  name: ActivityName;
  onDelete?: () => void;
}) {
  const { title, icon, place, to } = name;
  const round =
    activity.kind === 'copybook' || activity.kind === 'day'
      ? undefined
      : activity;
  return (
    <li className="stats-activity">
      <span className="stats-activity-icon">
        <WriteIcon name={icon} />
      </span>
      <div>
        <b>{title}</b>
        {to ? (
          <Link to={to}>{place}</Link>
        ) : (
          <span lang={activity.kind === 'copybook' ? 'zh-Hans' : undefined}>
            {place}
          </span>
        )}
        {activity.kind !== 'day' && (
          <small>
            <time dateTime={new Date(activity.at).toISOString()}>
              {formatTime(activity.at)}
            </time>
            {round?.seconds !== undefined &&
              ` · ${formatDuration(round.seconds)}`}
            {round && ` · ${t.stats.right(round.right, round.total)}`}
            {activity.kind === 'copybook' &&
              ` · ${t.stats.copybookChars(activity.chars.length)}`}
          </small>
        )}
      </div>
      {round && (
        <span
          className="stats-stars"
          role="img"
          aria-label={t.stats.starsLabel(round.stars)}
        >
          {stars(round.stars, 5)}
        </span>
      )}
      {onDelete && (
        <button
          type="button"
          className="stats-delete"
          aria-label={t.stats.deleteOne(title)}
          title={t.stats.delete}
          onClick={onDelete}
        >
          <WriteIcon name="trash" />
        </button>
      )}
    </li>
  );
}
