// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import type { CharacterJson } from 'hanzi-writer';
import { afterEach, expect, it, vi } from 'vitest';
import { STEPS } from '@/pages/copybook/model/steps.ts';
import { t } from '@/shared/i18n/en.ts';
import CopybookSteps from '@/pages/copybook/ui/CopybookSteps.tsx';

vi.mock('@/shared/ui/index.ts', () => ({
  CanvasCell: ({
    draw,
  }: {
    draw: (ctx: CanvasRenderingContext2D, s: number) => void;
  }) => {
    draw(
      {
        save: () => {},
        restore: () => {},
        translate: () => {},
        scale: () => {},
        fill: () => {},
        stroke: () => {},
        beginPath: () => {},
        moveTo: () => {},
        lineTo: () => {},
        setLineDash: () => {},
        fillStyle: '',
        strokeStyle: '',
        lineWidth: 0,
        lineCap: '',
        lineJoin: '',
      } as unknown as CanvasRenderingContext2D,
      64,
    );
    return <canvas />;
  },
}));

if (typeof Path2D === 'undefined') {
  globalThis.Path2D = class {
    constructor(public d = '') {}
  } as unknown as typeof Path2D;
}

const data = { strokes: ['M0', 'M1'] } as CharacterJson;
const drawn = {
  grade: 3 as const,
  mistakes: 0,
  paths: [
    undefined,
    [{ x: 0, y: 0 }],
    [
      { x: 0, y: 0 },
      { x: 4, y: 4 },
    ],
  ],
};

afterEach(cleanup);

it('shows the grid while strokes load and the finished steps afterwards', () => {
  const { rerender } = render(
    <CopybookSteps data={null} step={0} results={[]} gridKind="tian" />,
  );
  expect(screen.getByText(t.stepOf(1, STEPS.length))).toBeTruthy();
  expect(screen.getByText('1')).toBeTruthy();

  rerender(
    <CopybookSteps data={data} step={1} results={[drawn]} gridKind="mi" />,
  );
  expect(screen.getByText('★★★')).toBeTruthy();
  expect(document.querySelector('.step.active')).toBeTruthy();

  rerender(
    <CopybookSteps
      data={data}
      step={STEPS.length}
      results={STEPS.map(() => drawn)}
      gridKind="tian"
    />,
  );
  expect(screen.getByText(t.done)).toBeTruthy();
});
