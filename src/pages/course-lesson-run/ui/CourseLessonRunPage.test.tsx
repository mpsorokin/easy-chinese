// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { courseLesson } from '@/entities/course/model/courseLessons.ts';
import { storySteps } from '@/entities/course/model/courseLessons.ts';
import {
  getProgress,
  _resetProgressCache,
} from '@/entities/practice/model/progressStore.ts';
import { journeyKey } from '@/entities/practice/model/progress.ts';
import { t } from '@/shared/i18n/en.ts';
import CourseLessonRunPage from '@/pages/course-lesson-run/ui/CourseLessonRunPage.tsx';

const lesson = courseLesson('1')!;
const total = storySteps(lesson).length;

function renderRun(entry: string) {
  const router = createMemoryRouter(
    [
      {
        path: '/hsk/:level/lessons/:lesson/play/:step',
        element: <CourseLessonRunPage />,
      },
      { path: '/', element: <p>home</p> },
      { path: '/hsk/:level', element: <p>map</p> },
      { path: '/hsk/:level/lessons/:lesson', element: <p>lesson</p> },
    ],
    { initialEntries: [entry] },
  );
  return { router, ...render(<RouterProvider router={router} />) };
}

beforeEach(() => {
  localStorage.clear();
  _resetProgressCache();
  window.scrollTo = () => {};
});
afterEach(cleanup);

it('walks the dialogues and finishes back on the lesson', () => {
  renderRun('/hsk/1/lessons/1/play/1');
  expect(
    screen.getByRole('heading', { name: t.courseExercises('exercise1') }),
  ).toBeTruthy();
  expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe(
    '1',
  );
  const next = screen.getByRole('link', { name: t.nextExercise });
  expect(next.getAttribute('href')).toBe('/hsk/1/lessons/1/play/2');
  fireEvent.click(screen.getByRole('button', { name: t.showPinyinEnglish }));
  expect(
    screen.getByRole('button', { name: t.hidePinyinEnglish }),
  ).toBeTruthy();

  cleanup();
  const done = renderRun(`/hsk/1/lessons/1/play/${total}`);
  fireEvent.click(screen.getByRole('link', { name: t.finishLesson }));
  expect(done.router.state.location.pathname).toBe('/hsk/1/lessons/1');
  expect(
    getProgress().journey?.[journeyKey('1', lesson.id, 'story')]?.best,
  ).toBe(3);
});

it('keeps the journey flag and sends a bad address back', () => {
  renderRun('/hsk/1/lessons/1/play/1?from=journey');
  expect(screen.getByRole('link', { name: t.journey.toMap })).toBeTruthy();
  expect(
    screen.getByRole('link', { name: t.nextExercise }).getAttribute('href'),
  ).toBe('/hsk/1/lessons/1/play/2?from=journey');
  cleanup();

  renderRun(`/hsk/1/lessons/1/play/${total}?from=journey`);
  expect(
    screen.getByRole('link', { name: t.finishLesson }).getAttribute('href'),
  ).toContain('tab=journey');
  cleanup();

  const missing = renderRun('/hsk/9/lessons/1/play/1');
  expect(missing.router.state.location.pathname).toBe('/');
  cleanup();
  const step = renderRun('/hsk/1/lessons/1/play/99');
  expect(step.router.state.location.pathname).toBe('/hsk/1/lessons/1');
});
