// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

// Stands in for HanziWriter's constructor, which adds document listeners it never removes.
vi.mock('hanzi-writer', () => ({
  default: class {
    _options = {};
    _renderState = { cancelAll: vi.fn() };
    constructor() {
      document.addEventListener('mouseup', onPointerEnd);
      document.addEventListener('touchend', onPointerEnd);
    }
    cancelQuiz() {}
    updateDimensions() {}
  },
}));
vi.mock('@/shared/ui/index.ts', () => ({
  CanvasCell: () => null,
  useElementSize: () => ({ width: 100, height: 100 }),
}));

const onPointerEnd = vi.fn();

globalThis.ResizeObserver ??= class {
  observe() {}
  disconnect() {}
  unobserve() {}
};

const { default: WritingCell } =
  await import('@/entities/hanzi/ui/WritingCell.tsx');

afterEach(cleanup);

const cell = (
  <WritingCell
    char="人"
    gridKind="tian"
    outline={1}
    active={false}
    quizKey="0"
    strict={1}
    hint={0}
    speed={1}
  />
);

it('removes the document listeners of its writer when unmounted', () => {
  const { unmount } = render(cell);
  document.dispatchEvent(new Event('mouseup'));
  expect(onPointerEnd).toHaveBeenCalledTimes(1);

  unmount();
  document.dispatchEvent(new Event('mouseup'));
  document.dispatchEvent(new Event('touchend'));
  expect(onPointerEnd).toHaveBeenCalledTimes(1);
});

it('leaves document.addEventListener as it was', () => {
  render(cell);
  expect(Object.hasOwn(document, 'addEventListener')).toBe(false);
});
