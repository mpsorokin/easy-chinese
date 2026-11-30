// Building blocks of the statistics page: tiles, section headings and character lists.
import type { ComponentProps, ReactNode } from 'react';
import { Link } from 'react-router';
import type { CharSummary } from '@/widgets/stats/model/stats.ts';
import { t } from '@/shared/i18n/index.ts';
import { Meter } from '@/shared/ui/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';

export type Icon = ComponentProps<typeof WriteIcon>['name'] | 'character';
type Tone = 'jade' | 'violet' | 'gold' | 'rose' | 'slate';

export function StatsIcon({ name }: { name: Icon }) {
  return name === 'character' ? (
    <span className="stats-character-icon" aria-hidden lang="zh-Hans">
      字
    </span>
  ) : (
    <WriteIcon name={name} />
  );
}

export function Stat({
  icon,
  label,
  value,
  tone,
  hint,
  goal,
}: {
  icon: Icon;
  label: string;
  value: string | number;
  tone?: Tone;
  hint?: string;
  goal?: { value: number; max: number };
}) {
  return (
    <div className="stats-tile" data-tone={tone} title={hint}>
      <dt>
        <StatsIcon name={icon} />
        {label}
      </dt>
      <dd>
        {value}
        {goal && <Meter value={goal.value} max={goal.max} />}
      </dd>
    </div>
  );
}

export function SectionHeading({
  id,
  icon,
  title,
  action,
  children,
}: {
  id: string;
  icon: Icon;
  title: string;
  action?: { to: string; label: string };
  children?: ReactNode; // a control in place of the action link
}) {
  return (
    <div className="stats-section-heading">
      <h2 id={id}>
        <StatsIcon name={icon} />
        {title}
      </h2>
      {action && (
        <Link className="stats-action" to={action.to}>
          {action.label}
          <WriteIcon name="arrow" />
        </Link>
      )}
      {children}
    </div>
  );
}

export function CharList({
  chars,
  empty,
}: {
  chars: readonly CharSummary[];
  empty: string;
}) {
  if (!chars.length) return <p className="stats-empty">{empty}</p>;
  return (
    <ul className="stats-chars" role="list">
      {chars.map(({ char, best, attempts }) => (
        <li
          key={char}
          aria-label={t.stats.charLabel(char, best, attempts)}
          title={t.stats.charLabel(char, best, attempts)}
        >
          <b lang="zh-Hans" aria-hidden>
            {char}
          </b>
          <span className="stats-stars" aria-hidden>
            {'★'.repeat(best)}
            <span>{'★'.repeat(3 - best)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
