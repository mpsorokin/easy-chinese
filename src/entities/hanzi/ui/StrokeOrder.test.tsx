// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { CharacterJson } from 'hanzi-writer';
import { afterEach, expect, it, vi } from 'vitest';
import { t } from '@/shared/i18n/en.ts';
import StrokeOrder from '@/entities/hanzi/ui/StrokeOrder.tsx';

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
        fillStyle: '',
      } as unknown as CanvasRenderingContext2D,
      64,
    );
    return <canvas />;
  },
  WriteIcon: () => null,
}));

if (typeof Path2D === 'undefined') {
  globalThis.Path2D = class {
    constructor(public d = '') {}
  } as unknown as typeof Path2D;
}

const strokes = { strokes: ['M0', 'M1', 'M2'] } as CharacterJson;

const box = (el: Element, left: number, right: number) => {
  el.getBoundingClientRect = () => ({
    left,
    right,
    top: 0,
    bottom: 10,
    width: right - left,
    height: 10,
    x: left,
    y: 0,
    toJSON: () => ({}),
  });
};

afterEach(cleanup);

it('lists the strokes, scrolls the current one into view and hides the strip', () => {
  const onPick = vi.fn();
  const onToggle = vi.fn();
  const { rerender } = render(
    <StrokeOrder
      data={strokes}
      current={0}
      onPick={onPick}
      shown
      onToggle={onToggle}
    />,
  );
  expect(document.querySelector('.order-toggle')!.textContent).toContain(
    '3 strokes',
  );
  const strip = document.getElementById('stroke-order-strip')!;
  box(strip, 0, 100);
  box(strip.children[2]!, 140, 180);
  fireEvent.click(screen.getByRole('button', { name: t.strokeTitle(3) }));
  expect(onPick).toHaveBeenCalledWith(2);

  rerender(
    <StrokeOrder
      data={strokes}
      current={2}
      onPick={onPick}
      shown
      onToggle={onToggle}
    />,
  );
  box(strip, 0, 100);
  box(strip.children[0]!, -40, -10);
  rerender(
    <StrokeOrder
      data={strokes}
      current={0}
      onPick={onPick}
      shown
      onToggle={onToggle}
    />,
  );

  fireEvent.click(screen.getByRole('button', { name: /Hide stroke order/ }));
  expect(onToggle).toHaveBeenCalled();
  rerender(
    <StrokeOrder
      data={null}
      current={0}
      onPick={onPick}
      shown={false}
      onToggle={onToggle}
    />,
  );
  expect(document.getElementById('stroke-order-strip')!.hidden).toBe(true);
  expect(
    screen.getByRole('button', { name: /Show stroke order/ }).textContent,
  ).toContain(t.show);
});
