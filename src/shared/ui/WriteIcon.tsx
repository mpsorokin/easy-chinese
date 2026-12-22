// Line icons on a 24 × 24 grid, drawn with the current text color.
import { iconPaths as paths } from '@/shared/ui/iconPaths.ts';

// Solid shapes: filled; the lock has no outline at all.
const filled: ReadonlySet<string> = new Set(['play', 'lock']);

export type IconName = keyof typeof paths;

export default function WriteIcon({
  name,
  strokeWidth = 2,
  className,
}: {
  name: IconName;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      className={`write-icon write-icon-${name}${className ? ` ${className}` : ''}`}
      viewBox="0 0 24 24"
      fill={filled.has(name) ? 'currentColor' : 'none'}
      stroke={name === 'lock' ? 'none' : 'currentColor'}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={paths[name]} />
    </svg>
  );
}
