// @vitest-environment jsdom
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { beforeAll, expect, it } from 'vitest';
import { loadDialogues } from '@/entities/course/model/courseDialogues.ts';
import { t } from '@/shared/i18n/en.ts';
import CourseExercisePage from '@/pages/course-exercise/ui/CourseExercisePage.tsx';
import { renderRoute } from '@/shared/lib/test/router.tsx';

function renderExercise(entry: string) {
  return renderRoute(
    [
      {
        path: '/hsk/:level/lessons/:lesson/:exercise',
        element: <CourseExercisePage />,
      },
      { path: '/', element: <p>home</p> },
    ],
    entry,
  );
}

// Loaded before, so the page renders at once.
beforeAll(() => loadDialogues(1));

it('shows a dialogue and the word list, and leaves an unknown exercise', () => {
  renderExercise('/hsk/1/lessons/1/exercise1');
  expect(
    screen.getByRole('heading', { name: t.courseExercises('exercise1') }),
  ).toBeTruthy();
  const pinyin = screen.getByRole('button', { name: t.readingPinyin });
  fireEvent.click(pinyin);
  expect(pinyin.getAttribute('aria-pressed')).toBe('true');
  cleanup();

  renderExercise('/hsk/1/lessons/1/words');
  expect(
    screen.getByRole('heading', { name: t.courseExercises('words') }),
  ).toBeTruthy();
  cleanup();

  const gone = renderExercise('/hsk/1/lessons/1/nope');
  expect(gone.router.state.location.pathname).toBe('/');
});
