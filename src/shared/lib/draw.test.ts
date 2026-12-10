// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';

if (typeof Path2D === 'undefined') {
  globalThis.Path2D = class {
    constructor(public d = '') {}
  } as unknown as typeof Path2D;
}
import {
  drawGrid,
  drawUserPaths,
  fillStrokes,
  prepCanvas,
  toCharSpace,
} from '@/shared/lib/draw.ts';

function context() {
  const ctx = {
    save: () => {},
    restore: () => {},
    setTransform: () => {},
    clearRect: () => {},
    beginPath: () => {},
    moveTo: () => {},
    lineTo: () => {},
    stroke: () => {},
    fill: () => {},
    translate: () => {},
    scale: () => {},
    setLineDash: () => {},
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 0,
    lineCap: '',
    lineJoin: '',
  };
  return ctx as unknown as CanvasRenderingContext2D;
}

const canvas = () => {
  const cv = document.createElement('canvas');
  cv.getContext = (() =>
    context()) as unknown as HTMLCanvasElement['getContext'];
  return cv;
};

afterEach(() => {
  Object.defineProperty(window, 'devicePixelRatio', {
    value: 1,
    configurable: true,
  });
});

describe('prepCanvas', () => {
  it('sizes the canvas for the pixel ratio, capped at 3', () => {
    Object.defineProperty(window, 'devicePixelRatio', {
      value: 4,
      configurable: true,
    });
    const cv = canvas();
    prepCanvas(cv, 10, 20);
    expect(cv.width).toBe(30);
    expect(cv.height).toBe(60);

    Object.defineProperty(window, 'devicePixelRatio', {
      value: 0,
      configurable: true,
    });
    const square = canvas();
    prepCanvas(square, 10);
    expect(square.width).toBe(10);
    expect(square.height).toBe(10);
  });

  it('refuses a canvas without a 2d context', () => {
    const cv = document.createElement('canvas');
    cv.getContext = () => null;
    expect(() => prepCanvas(cv, 10)).toThrow(/Canvas 2D/);
  });
});

describe('drawing', () => {
  const ctx = context();

  it('draws a tian grid and a mi grid', () => {
    drawGrid(ctx, 20, 'tian', '1,2,3');
    drawGrid(ctx, 20, 'mi', '1,2,3', 0.2, 30);
  });

  it('parses a stroke list once and fills a slice of it', () => {
    const strokes = ['M0 0', 'M1 1'];
    fillStrokes(ctx, strokes, 0, 2, '#000');
    fillStrokes(ctx, strokes, 2, 2, '#fff');
  });

  it('maps character space and skips paths that are too short to draw', () => {
    toCharSpace(ctx, 64, 3);
    drawUserPaths(
      ctx,
      [
        undefined,
        [{ x: 0, y: 0 }],
        [
          { x: 0, y: 0 },
          { x: 1, y: 1 },
        ],
      ],
      '#000',
    );
    drawUserPaths(
      ctx,
      [
        [
          { x: 0, y: 0 },
          { x: 2, y: 2 },
        ],
      ],
      '#111',
      10,
    );
  });
});
