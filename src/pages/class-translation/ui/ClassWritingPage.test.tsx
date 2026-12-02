// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { t } from '@/shared/i18n/en.ts';
import ClassWritingPage from './ClassWritingPage.tsx';

vi.mock('@/entities/hanzi/model/useCharData.ts', () => ({
  useCharData: () => ({ status: 'ready', retry: () => {} }),
}));

vi.mock('@/entities/hanzi/ui/WritingCell.tsx', () => ({
  default: () => <div className="writer-host" />,
}));

function renderWriting(entry: string) {
  const router = createMemoryRouter(
    [
      {
        path: '/my-classes/:lesson/write/:part?',
        element: <ClassWritingPage />,
      },
      { path: '/my-classes/:lesson?', element: <p>catalog</p> },
    ],
    { initialEntries: [entry] },
  );
  return { router, ...render(<RouterProvider router={router} />) };
}

afterEach(() => {
  cleanup();
  localStorage.clear();
});

it('sends an unknown class back to the catalog', () => {
  const { router } = renderWriting('/my-classes/99999/write');
  expect(router.state.location.pathname).toBe('/my-classes');
});

it('sends an unknown part back to the lesson', () => {
  const { router } = renderWriting('/my-classes/1/write/99');
  expect(router.state.location.pathname).toBe('/my-classes/1');
});

it('opens the writing round for a class', () => {
  renderWriting('/my-classes/1/write');
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
    t.classWriting,
  );
  expect(screen.getByText(t.classWritingInstruction)).toBeTruthy();
});
