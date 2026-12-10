// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { textImage } from '@/features/worksheet/lib/textImage.ts';

const ctx = {
  measureText: () => ({ width: 10 }),
  fillText: () => {},
  font: '',
  fillStyle: '',
  textBaseline: '',
};

afterEach(() => {
  vi.restoreAllMocks();
});

it('draws plain and letter-spaced lines on either side', async () => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    ctx as unknown as CanvasRenderingContext2D,
  );
  HTMLCanvasElement.prototype.toBlob = (cb) => {
    cb(new Blob(['png']));
  };
  const right = await textImage(
    [
      { text: '你好', size: 12, spacing: 1, color: '#abc' },
      { text: 'ni hao', size: 8, weight: 700 },
    ],
    'right',
  );
  expect(right.png.byteLength).toBeGreaterThan(0);
  expect(right.width).toBeGreaterThan(0);
  const left = await textImage([{ text: 'a', size: 10 }], 'left');
  expect(left.height).toBeGreaterThan(0);
});

it('fails when the canvas cannot be used', async () => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  await expect(textImage([{ text: 'a', size: 10 }], 'left')).rejects.toThrow(
    /Canvas 2D/,
  );

  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    ctx as unknown as CanvasRenderingContext2D,
  );
  HTMLCanvasElement.prototype.toBlob = (cb) => cb(null);
  await expect(textImage([{ text: 'a', size: 10 }], 'left')).rejects.toThrow(
    /Could not render/,
  );
});
