// Building blocks of the statistics page: figures and section headings.
import type { ReactNode } from 'react';
import { WriteIcon, type IconName } from '@/shared/ui/index.ts';

export function Stat({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="stats-figure">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export function SectionHeading({
  id,
  icon,
  title,
  children,
}: {
  id: string;
  icon: IconName;
  title: string;
  children?: ReactNode; // a note or a link on the right
}) {
  return (
    <div className="stats-heading">
      <h2 id={id}>
        <WriteIcon name={icon} />
        {title}
      </h2>
      {children}
    </div>
  );
}
