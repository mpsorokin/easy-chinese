// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import CharacterGrid from './CharacterGrid.tsx';

const charData = vi.hoisted(() => ({
  current: null as { strokes: string[] } | null,
}));
vi.mock('@/entities/hanzi/index.ts', () => ({
  useCharData: () => ({ data: charData.current }),
}));

afterEach(() => {
  cleanup();
  charData.current = null;
});

it('draws the radical strokes in red and the rest in the text colour', () => {
  charData.current = { strokes: ['M1 1', 'M2 2', 'M3 3', 'M4 4'] };
  const { container } = render(<CharacterGrid c="说" leading={2} />);
  const fills = [...container.querySelectorAll('g path')].map((p) =>
    p.getAttribute('fill'),
  );
  expect(fills).toEqual([
    'var(--r-red)',
    'var(--r-red)',
    'currentColor',
    'currentColor',
  ]);
  // The character stays in the text for screen readers and search.
  const text = container.querySelector('.visually-hidden');
  expect(text?.textContent).toBe('说');
});

it('shows the character as text until the strokes load', () => {
  const { container } = render(<CharacterGrid c="说" leading={2} />);
  expect(container.querySelector('g path')).toBeNull();
  expect(container.querySelector('.visually-hidden')).toBeNull();
  expect(container.textContent).toBe('说');
});
