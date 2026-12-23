import { useRef, useState, type PointerEvent } from 'react';
import { t } from '@/shared/i18n/index.ts';
import { SheetDialog } from '@/shared/ui/index.ts';
import './playbackSpeed.css';

type SpeedProps = {
  speed: number;
  speeds: readonly number[];
  presets: readonly number[];
  onChange: (speed: number) => void;
};

const label = (speed: number) => `${speed}×`;

// One division is 0.05×. The two players support different, non-uniform sets of rates.
const tick = (speed: number) => Math.round(speed * 20);
const visibleTicks = 14;

function SpeedPicker({ speed, speeds, presets, onChange }: SpeedProps) {
  const start = useRef<number | null>(null);
  const [preview, setPreview] = useState<number>();
  const current = preview ?? speed;
  const first = tick(speeds[0]!);
  const last = tick(speeds[speeds.length - 1]!);

  function select(next: number) {
    if (next !== speed) onChange(next);
  }

  // Tap a mark or slide the ruler under the centre line. Commit on release so
  // dragging across several marks doesn't restart the sentence at each one.
  function point(event: PointerEvent<HTMLDivElement>, release: boolean) {
    if (!event.isPrimary || start.current === null) return;
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const drag = start.current - event.clientX;
    const moved = Math.abs(drag) > 5;
    const offset = moved ? drag : event.clientX - left - width / 2;
    const target = tick(speed) + (offset * visibleTicks) / width;
    const next = speeds.reduce((best, rate) =>
      Math.abs(tick(rate) - target) < Math.abs(tick(best) - target)
        ? rate
        : best,
    );
    if (release) {
      start.current = null;
      setPreview(undefined);
      select(next);
    } else {
      setPreview(moved ? next : undefined);
    }
  }

  return (
    <div className="speed-picker">
      <div className="speed-value" aria-hidden="true">
        {label(current)}
      </div>
      <div
        className="speed-ruler"
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          start.current = event.clientX;
        }}
        onPointerMove={(event) => point(event, false)}
        onPointerUp={(event) => point(event, true)}
        onLostPointerCapture={() => {
          start.current = null;
          setPreview(undefined);
        }}
      >
        <input
          type="range"
          min={0}
          max={speeds.length - 1}
          value={speeds.indexOf(current)}
          aria-label={t.readingSpeed}
          aria-valuetext={label(current)}
          onChange={(event) => select(speeds[event.target.valueAsNumber]!)}
        />
        {Array.from({ length: last - first + 1 }, (_, index) => {
          const mark = first + index;
          const rate = mark / 20;
          const isolated =
            !speeds.includes((mark - 1) / 20) &&
            !speeds.includes((mark + 1) / 20);
          const major = speeds.includes(rate) && (mark % 2 === 0 || isolated);
          return (
            <span
              key={mark}
              aria-hidden="true"
              className="speed-tick"
              data-major={major}
              data-current={mark === tick(current)}
              style={{
                left: `${50 + ((mark - tick(current)) * 100) / visibleTicks}%`,
              }}
            >
              {major && rate.toFixed(mark % 2 === 0 ? 1 : 2)}
            </span>
          );
        })}
      </div>
      <div className="speed-presets">
        {presets.map((rate) => (
          <button
            key={rate}
            type="button"
            aria-pressed={rate === current}
            onClick={() => select(rate)}
          >
            {label(rate)}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function PlaybackSpeed(props: SpeedProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="story-speed"
        aria-haspopup="dialog"
        aria-label={t.readingSpeed}
        aria-description={label(props.speed)}
        title={t.readingSpeed}
        onClick={() => setOpen(true)}
      >
        {label(props.speed)}
      </button>
      {open && (
        <SheetDialog
          title={t.readingSpeed}
          doneLabel={t.done}
          onClose={() => setOpen(false)}
        >
          <SpeedPicker {...props} />
        </SheetDialog>
      )}
    </>
  );
}
