import type { ComponentProps } from 'react';
import { Link } from 'react-router';
import PageToolbar from '@/features/toggle-theme/ui/PageToolbar.tsx';
import { t } from '@/shared/i18n/en.ts';
import WriteIcon from '@/shared/ui/WriteIcon.tsx';
import '@/widgets/study-header/ui/study.css';

export default function StudyPageHeader({
  title,
  description,
  icon,
  iconStrokeWidth,
  link,
}: {
  title: string;
  description: string;
  icon: ComponentProps<typeof WriteIcon>['name'];
  iconStrokeWidth?: number;
  link: { to: string; label: string };
}) {
  return (
    <header className="page-header study-hero">
      <PageToolbar back={{ to: '/', children: t.homeLabel }}>
        <WriteIcon name="chevron" className="study-breadcrumb" />
        <Link className="toolbar-link" to={link.to}>
          {link.label}
        </Link>
      </PageToolbar>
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
