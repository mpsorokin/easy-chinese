import { useEffect, useRef } from 'react';
import type { ComponentProps } from 'react';
import { prepCanvas } from '@/shared/lib/index.ts';

type CanvasCellProps = Omit<ComponentProps<'canvas'>, 'size' | 'height'> & {
  size: number;
  height?: number;
  draw: (ctx: CanvasRenderingContext2D, size: number) => void;
};

// Small canvas that renders crisply on high-DPI screens.
// draw(ctx, size) runs when the size or `draw` itself changes: resizing a canvas reallocates
// and clears it, so redrawing on every render of a strip of cells adds up. The React Compiler
// keeps an inline `draw` the same function until something it reads changes.
export default function CanvasCell({
  size,
  height = size,
  draw,
  className,
  style,
  ...rest
}: CanvasCellProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const ctx = prepCanvas(ref.current, size, height);
    draw(ctx, size);
  }, [size, height, draw]);
  return (
    <canvas
      ref={ref}
      className={className}
      style={{ width: size, height, ...style }}
      {...rest}
    />
  );
}
