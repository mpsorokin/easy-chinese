import { useCallback, useEffect, useRef } from 'react';
import type { CharacterJson } from 'hanzi-writer';
import { CanvasCell } from '@/shared/ui/index.ts';
import { toCharSpace, fillStrokes } from '@/shared/lib/index.ts';
import { writingColors } from '@/shared/config/index.ts';
import type { WritingColors } from '@/shared/config/index.ts';
import { useTheme } from '@/shared/lib/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import '@/entities/hanzi/ui/StrokeOrder.css';

const CELL = 64;
const FILL = { width: '100%', height: '100%' };

// One cell of the strip: the strokes before `index`, the stroke itself and the rest.
// A stable `draw` keeps the cell from being redrawn when only the current stroke moves.
function StrokeCell({
  strokes,
  index,
  colors,
}: {
  strokes: readonly string[];
  index: number;
  colors: WritingColors;
}) {
  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, s: number) => {
      const n = strokes.length;
      ctx.save();
      toCharSpace(ctx, s, 6);
      fillStrokes(ctx, strokes, index + 1, n, colors.strokeTodo);
      fillStrokes(ctx, strokes, 0, index, colors.strokeDone);
      fillStrokes(ctx, strokes, index, index + 1, colors.accent);
      ctx.restore();
    },
    [strokes, index, colors],
  );
  return <CanvasCell size={CELL} style={FILL} aria-hidden="true" draw={draw} />;
}

// "Stroke order" strip: each cell shows the previous strokes plus the current one in red.
export default function StrokeOrder({
  data,
  current,
  onPick,
  shown,
  onToggle,
}: {
  data: CharacterJson | null;
  current: number;
  onPick: (index: number) => void;
  shown: boolean;
  onToggle: () => void;
}) {
  const colors = writingColors[useTheme().resolved];
  const boxRef = useRef<HTMLDivElement>(null);
  const strokes = data?.strokes ?? []; // empty while loading
  const n = strokes.length;

  // Keep the current stroke visible in the horizontally scrolling strip.
  useEffect(() => {
    const strip = boxRef.current;
    const el = strip?.children[current];
    if (!strip || !el || !shown) return;
    const { left, right } = el.getBoundingClientRect();
    const bounds = strip.getBoundingClientRect();
    const offset =
      left < bounds.left
        ? left - bounds.left
        : Math.max(0, right - bounds.right);
    if (offset) strip.scrollLeft += offset;
  }, [current, data, shown]);

  return (
    <section className="write-strokes" aria-labelledby="stroke-order-heading">
      <div className="write-section-head">
        <h2 id="stroke-order-heading">
          <WriteIcon name="pencil" /> {t.strokeOrder}
        </h2>
        <button
          type="button"
          className="order-toggle"
          aria-label={`${shown ? t.strokeOrderHide : t.show} ${t.strokeOrder.toLowerCase()}`}
          aria-expanded={shown}
          aria-controls="stroke-order-strip"
          onClick={onToggle}
        >
          {data ? t.strokeCount(n) : t.show}
          <WriteIcon name="chevron" />
        </button>
      </div>
      <div
        className="order"
        id="stroke-order-strip"
        ref={boxRef}
        hidden={!shown}
      >
        {strokes.map((_, i) => (
          <button
            key={i}
            type="button"
            className={i === current ? 'cur' : undefined}
            aria-label={t.strokeTitle(i + 1)}
            aria-current={i === current ? 'step' : undefined}
            onClick={() => onPick(i)}
          >
            <StrokeCell strokes={strokes} index={i} colors={colors} />
          </button>
        ))}
      </div>
    </section>
  );
}
