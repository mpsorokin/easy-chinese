import type { ReactNode } from 'react';
import { WriteIcon, type IconName } from '@/shared/ui/index.ts';
import './readAloud.css';

export default function PlayerBar({
  label,
  icon,
  position,
  seek,
  action,
  children,
  status,
  above,
}: {
  label: string;
  icon: IconName;
  position: string;
  seek: {
    label: string;
    description: string;
    min: number;
    max: number;
    step: number;
    value: number;
    onChange: (value: number) => void;
  };
  action?: ReactNode; // a button at the end of the heading
  children: ReactNode;
  status?: string | undefined;
  above?: ReactNode; // stays on the screen with the player
}) {
  const progress = seek.max ? Math.min(1, seek.value / seek.max) : 0;
  return (
    <section className="story-player" aria-label={label}>
      {above}
      <div className="story-player-card">
        <div className="story-player-heading">
          <span>
            <WriteIcon name={icon} />
            {label}
          </span>
          <span className="story-player-position">{position}</span>
          {action}
        </div>
        <div className="story-player-track">
          <span style={{ width: `${progress * 100}%` }} />
          <input
            type="range"
            min={seek.min}
            max={seek.max || 1}
            step={seek.step}
            value={seek.value}
            disabled={!seek.max}
            aria-label={seek.label}
            aria-valuetext={seek.description}
            onChange={(event) => seek.onChange(event.target.valueAsNumber)}
          />
        </div>
        <div className="story-player-controls">{children}</div>
        {status && <p role="status">{status}</p>}
      </div>
    </section>
  );
}
