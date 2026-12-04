import { useCallback } from 'react';
import type { CSSProperties } from 'react';
import type { CharacterJson } from 'hanzi-writer';
import { CanvasCell } from '@/shared/ui/index.ts';
import {
  drawGrid,
  toCharSpace,
  fillStrokes,
  drawUserPaths,
} from '@/shared/lib/index.ts';
import { STEPS } from '@/pages/copybook/model/steps.ts';
import type { GridKind } from '@/entities/hanzi/index.ts';
import { rgba, writingColors } from '@/shared/config/index.ts';
import type { WritingColors } from '@/shared/config/index.ts';
import { useTheme } from '@/shared/lib/index.ts';
import { t } from '@/shared/i18n/index.ts';
import type { StepResult } from '@/entities/practice/index.ts';
import '@/pages/copybook/ui/copybook.css';

const FILL: CSSProperties = { width: '100%', height: '100%', display: 'block' };
const CELL_SIZE = 64;
const NO_STROKES: readonly string[] = [];

// One step: what the user drew over the character once done, else the step's outline.
// A stable `draw` keeps finished cells from being redrawn on every stroke of the next one.
function StepCell({
  strokes,
  outline,
  result,
  gridKind,
  colors,
}: {
  strokes: readonly string[];
  outline: number;
  result: StepResult | undefined;
  gridKind: GridKind;
  colors: WritingColors;
}) {
  const draw = useCallback(
    (ctx: CanvasRenderingContext2D, w: number) => {
      const n = strokes.length;
      drawGrid(ctx, w, gridKind, colors.gridRgb, 0.3);
      ctx.save();
      toCharSpace(ctx, w, 3);
      if (result) {
        fillStrokes(ctx, strokes, 0, n, colors.stepBehindUser);
        drawUserPaths(ctx, result.paths, colors.ink);
      } else if (outline > 0) {
        fillStrokes(
          ctx,
          strokes,
          0,
          n,
          rgba(colors.stepOutlineRgb, 0.25 + 0.45 * outline),
        );
      }
      ctx.restore();
    },
    [strokes, outline, result, gridKind, colors],
  );
  return (
    <CanvasCell size={CELL_SIZE} style={FILL} aria-hidden="true" draw={draw} />
  );
}

// "Copybook" strip: one cell per step. Completed cells show what the user drew.
export default function CopybookSteps({
  data,
  step,
  results,
  gridKind,
}: {
  data: CharacterJson | null;
  step: number;
  results: StepResult[];
  gridKind: GridKind;
}) {
  const colors = writingColors[useTheme().resolved];
  const strokes = data?.strokes ?? NO_STROKES; // while loading: cells show only the grid
  return (
    <section className="write-steps" aria-label={t.copybook}>
      <div className="write-section-head">
        <span>
          {step < STEPS.length ? t.stepOf(step + 1, STEPS.length) : t.done}
        </span>
      </div>
      <div className="steps">
        {STEPS.map((s, i) => {
          const r = results[i];
          const cls =
            'step' +
            (i === step && !r ? ' active' : '') +
            (r ? ' g' + r.grade : '');
          return (
            <div
              key={i}
              className={cls}
              aria-current={i === step ? 'step' : undefined}
            >
              <StepCell
                strokes={strokes}
                outline={s.outline}
                result={r}
                gridKind={gridKind}
                colors={colors}
              />
              <span className="tag">{r ? '★'.repeat(r.grade) : i + 1}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
