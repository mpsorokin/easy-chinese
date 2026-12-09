import type { ReactNode } from 'react';
import { PageToolbar } from '@/features/toggle-theme/index.ts';

// The toolbar of a lesson-styled page (topic lessons, radicals): a chevron back link and the
// theme control.
export default function LessonToolbar({
  to,
  children,
}: {
  to: string;
  children: ReactNode; // the back link's label
}) {
  return (
    <PageToolbar
      back={{
        to,
        icon: 'chevron',
        className: 'hsk-back lesson-back',
        children,
      }}
    />
  );
}
