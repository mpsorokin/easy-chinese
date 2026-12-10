// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, expect, it } from 'vitest';
import { t } from '@/shared/i18n/en.ts';
import CourseExercisePage from '@/pages/course-exercise/ui/CourseExercisePage.tsx';

function renderExercise(entry: string) {
  const router = createMemoryRouter(
    [
      {
        path: '/hsk/:level/lessons/:lesson/:exercise',
        element: <CourseExercisePage />,
      },
      { path: '/', element: <p>home</p> },
    ],
    { initialEntries: [entry] },
  );
  return { router, ...render(<RouterProvider router={router} />) };
}

afterEach(cleanup);

it('shows a dialogue and the word list, and leaves an unknown exercise', () => {
  renderExercise('/hsk/1/lessons/1/exercise1');
  expect(
    screen.getByRole('heading', { name: t.courseExercises('exercise1') }),
  ).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: t.showPinyinEnglish }));
  expect(
    screen.getByRole('button', { name: t.hidePinyinEnglish }),
  ).toBeTruthy();
  cleanup();

  renderExercise('/hsk/1/lessons/1/words');
  expect(
    screen.getByRole('heading', { name: t.courseExercises('words') }),
  ).toBeTruthy();
  cleanup();

  const gone = renderExercise('/hsk/1/lessons/1/nope');
  expect(gone.router.state.location.pathname).toBe('/');
});
