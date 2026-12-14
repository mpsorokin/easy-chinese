import type { ComponentProps } from 'react';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import '@/widgets/study-header/ui/study.css';

export default function StudyPageHeader({
  title,
  description,
  icon,
  iconStrokeWidth,
}: {
  title: string;
  description: string;
  icon: ComponentProps<typeof WriteIcon>['name'];
  iconStrokeWidth?: number;
}) {
  return (
    <header className="page-header study-hero">
      <PageToolbar back={{ to: '/', children: t.homeLabel }} />
      <h1>
        <span className="study-hero-icon">
          <WriteIcon name={icon} strokeWidth={iconStrokeWidth} />
        </span>
        {title}
      </h1>
      <p>{description}</p>
    </header>
  );
}
