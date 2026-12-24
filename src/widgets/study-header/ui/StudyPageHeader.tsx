import type { ComponentProps } from 'react';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon, type IconName } from '@/shared/ui/index.ts';
import '@/widgets/study-header/ui/study.css';

export default function StudyPageHeader({
  title,
  kicker,
  description,
  icon,
  iconStrokeWidth,
  banner = false,
  back = { to: '/', children: t.homeLabel },
}: {
  title: string;
  kicker?: string;
  description: string;
  icon: IconName;
  iconStrokeWidth?: number;
  banner?: boolean; // the title on the banner of My Vocabulary
  back?: ComponentProps<typeof PageToolbar>['back']; // Home by default
}) {
  return (
    <header
      className={`page-header study-hero ${banner ? 'study-banner' : ''}`}
    >
      <PageToolbar back={back} />
      <h1>
        {kicker && (
          <span className="study-kicker" lang="zh-Hans" aria-hidden="true">
            {kicker}
          </span>
        )}
        <span className="study-hero-icon">
          <WriteIcon name={icon} strokeWidth={iconStrokeWidth} />
        </span>
        {title}
      </h1>
      <p>{description}</p>
    </header>
  );
}
