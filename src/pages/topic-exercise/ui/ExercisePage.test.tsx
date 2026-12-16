// @vitest-environment jsdom
import { cleanup, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { t } from '@/shared/i18n/en.ts';
import ExercisePage from '@/pages/topic-exercise/ui/ExercisePage.tsx';
import { renderRoute } from '@/shared/lib/test/router.tsx';

vi.mock('@/entities/hanzi/ui/WritingCell.tsx', () => ({
  default: () => <div className="writer-host" />,
}));

function renderExercise(entry: string) {
  return renderRoute(
    [
      {
        path: '/hsk/:level/topics/:lesson/:exercise',
        element: <ExercisePage />,
      },
      { path: '/', element: <p>home</p> },
      { path: '/hsk/:level', element: <p>level</p> },
      { path: '/hsk/:level/topics/:lesson', element: <p>topic</p> },
    ],
    entry,
  );
}

it('opens a topic quiz and sends writing or a bad address back', () => {
  renderExercise('/hsk/1/topics/2/meaning');
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
    `${t.lessonN(2)} · ${t.exercises.meaning.title}`,
  );
  cleanup();

  expect(
    renderExercise('/hsk/9/topics/1/meaning').router.state.location.pathname,
  ).toBe('/');
  cleanup();
  expect(
    renderExercise('/hsk/1/topics/999/meaning').router.state.location.pathname,
  ).toBe('/hsk/1');
  cleanup();
  expect(
    renderExercise('/hsk/1/topics/2/write').router.state.location.pathname,
  ).toBe('/hsk/1/topics/2');
});
