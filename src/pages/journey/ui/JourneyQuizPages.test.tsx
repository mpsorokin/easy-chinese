// @vitest-environment jsdom
import type { ReactNode } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Grade } from '@/entities/practice/model/grading.ts';
import type { Question } from '@/entities/practice/model/exercises.ts';
import {
  getProgress,
  _resetProgressCache,
} from '@/entities/practice/model/progressStore.ts';
import { journeyKey } from '@/entities/practice/model/progress.ts';
import { t } from '@/shared/i18n/en.ts';
import {
  JourneyCheckpointPage,
  JourneyPracticePage,
  JourneyReviewPage,
} from '@/pages/journey/ui/JourneyQuizPages.tsx';

vi.mock('@/widgets/quiz/index.ts', () => ({
  QuizPage: ({
    title,
    build,
    onFinish,
    resultNote,
  }: {
    title: ReactNode;
    build: () => Question[];
    onFinish: (grade: Grade) => void;
    resultNote?: (right: number, total: number, grade: Grade) => ReactNode;
  }) => {
    const total = build().length || 1;
    return (
      <div>
        <h1>{title}</h1>
        <p>{resultNote?.(0, total, 1)}</p>
        <p>{resultNote?.(total, total, 3)}</p>
        <button type="button" onClick={() => onFinish(3)}>
          finish
        </button>
      </div>
    );
  },
}));

function renderPage(entry: string, path: string, element: ReactNode) {
  const router = createMemoryRouter(
    [
      { path, element },
      { path: '/', element: <p>home</p> },
      { path: '/hsk/:level', element: <p>map</p> },
    ],
    { initialEntries: [entry] },
  );
  return { router, ...render(<RouterProvider router={router} />) };
}

beforeEach(() => {
  localStorage.clear();
  _resetProgressCache();
});
afterEach(cleanup);

it('runs a part practice and remembers a passing grade', () => {
  renderPage(
    '/hsk/1/journey/practice/1/1',
    '/hsk/:level/journey/practice/:lesson/:part',
    <JourneyPracticePage />,
  );
  expect(screen.getByText(t.journey.xpGained(0))).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'finish' }));
  expect(getProgress().journey?.[journeyKey('1', 1, 'practice', 1)]?.best).toBe(
    3,
  );
  cleanup();

  const missing = renderPage(
    '/hsk/1/journey/practice/1/99',
    '/hsk/:level/journey/practice/:lesson/:part',
    <JourneyPracticePage />,
  );
  expect(missing.router.state.location.pathname).toBe('/hsk/1');
  cleanup();
  const level = renderPage(
    '/hsk/9/journey/practice/1/1',
    '/hsk/:level/journey/practice/:lesson/:part',
    <JourneyPracticePage />,
  );
  expect(level.router.state.location.pathname).toBe('/');
});

it('seals a checkpoint and reviews whatever is due', () => {
  renderPage(
    '/hsk/1/journey/checkpoint/1',
    '/hsk/:level/journey/checkpoint/:lesson',
    <JourneyCheckpointPage />,
  );
  expect(screen.getByText(t.journey.notSealed)).toBeTruthy();
  expect(screen.getByText(t.journey.sealed)).toBeTruthy();
  cleanup();

  const missing = renderPage(
    '/hsk/1/journey/checkpoint/99',
    '/hsk/:level/journey/checkpoint/:lesson',
    <JourneyCheckpointPage />,
  );
  expect(missing.router.state.location.pathname).toBe('/hsk/1');
  cleanup();

  renderPage(
    '/hsk/1/journey/review',
    '/hsk/:level/journey/review',
    <JourneyReviewPage />,
  );
  expect(screen.getByRole('heading', { name: t.journey.review })).toBeTruthy();
  cleanup();
  const level = renderPage(
    '/hsk/9/journey/review',
    '/hsk/:level/journey/review',
    <JourneyReviewPage />,
  );
  expect(level.router.state.location.pathname).toBe('/');
});
