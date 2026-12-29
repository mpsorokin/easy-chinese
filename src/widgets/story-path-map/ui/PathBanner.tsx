import type { ReactNode } from 'react';
import '@/widgets/story-path-map/ui/pathBanner.css';

// The card at the top of the pages of Story Path.
export default function PathBanner({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <header className={className ? `path-banner ${className}` : 'path-banner'}>
      {children}
    </header>
  );
}
