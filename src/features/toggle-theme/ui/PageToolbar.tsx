import type { ComponentProps, ReactNode } from 'react';
import { BackLink } from '@/shared/ui/index.ts';
import ThemeControl from '@/features/toggle-theme/ui/ThemeControl.tsx';

// The row at the top of most pages: a back link, optional extra links and the theme control.
export default function PageToolbar({
  back,
  children,
}: {
  back: ComponentProps<typeof BackLink> | undefined;
  children?: ReactNode;
}) {
  return (
    <div className="theme-toolbar">
      {back && <BackLink {...back} />}
      {children}
      <ThemeControl />
    </div>
  );
}
