// @vitest-environment jsdom
import { cleanup, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { t } from '@/shared/i18n/en.ts';
import CourseQuizPage from '@/pages/course-quiz/ui/CourseQuizPage.tsx';
import { renderRoute } from '@/shared/lib/test/router.tsx';

vi.mock('@/entities/hanzi/ui/WritingCell.tsx', () => ({
  default: () => <div className="writer-host" />,
}));

function renderQuiz(entry: string) {
  return renderRoute(
    [
      {
        path: '/hsk/:level/lessons/:lesson/quiz/:part/:exercise',
        element: <CourseQuizPage />,
      },
      { path: '/', element: <p>home</p> },
      { path: '/hsk/:level', element: <p>level</p> },
      { path: '/hsk/:level/lessons', element: <p>lessons</p> },
      { path: '/hsk/:level/lessons/:lesson', element: <p>lesson</p> },
    ],
    entry,
  );
}

it('opens a part quiz and sends a bad address back', () => {
  renderQuiz('/hsk/1/lessons/1/quiz/1/meaning');
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
    `${t.lessonN(1)} · ${t.partN(1)} · ${t.exercises.meaning.title}`,
  );
  cleanup();

  expect(
    renderQuiz('/hsk/9/lessons/1/quiz/1/meaning').router.state.location
      .pathname,
  ).toBe('/');
  cleanup();
  expect(
    renderQuiz('/hsk/1/lessons/99/quiz/1/meaning').router.state.location,
  ).toMatchObject({ pathname: '/hsk/1', search: '?tab=lessons' });
  cleanup();
  expect(
    renderQuiz('/hsk/1/lessons/1/quiz/1/write').router.state.location.pathname,
  ).toBe('/hsk/1/lessons/1');
  cleanup();
  expect(
    renderQuiz('/hsk/1/lessons/1/quiz/99/meaning').router.state.location
      .pathname,
  ).toBe('/hsk/1/lessons/1');
});
