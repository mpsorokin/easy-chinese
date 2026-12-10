// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { HSK1_LEVEL, lessonWords } from '@/entities/hanzi/model/hsk.ts';
import { _resetProgressCache } from '@/entities/practice/model/progressStore.ts';
import { t } from '@/shared/i18n/en.ts';
import LessonPage from '@/pages/topic-lesson/ui/LessonPage.tsx';

const lessons = HSK1_LEVEL.lessons;
const withWords = lessons.findIndex(
  (_, i) => lessonWords(HSK1_LEVEL, i).length > 0,
);
const withoutWords = lessons.findIndex(
  (_, i) => lessonWords(HSK1_LEVEL, i).length === 0,
);

function renderLesson(entry: string) {
  const router = createMemoryRouter(
    [
      { path: '/hsk/:level/topics/:lesson', element: <LessonPage /> },
      { path: '/', element: <p>home</p> },
      { path: '/hsk/:level', element: <p>level</p> },
      { path: '/hsk/:level/topics/:lesson/write', element: <p>write</p> },
      { path: '/hsk/:level/topics/:lesson/:exercise', element: <p>quiz</p> },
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

it('shows a topic, its neighbours and both ways into practice', () => {
  const middle = lessons[1]!;
  const { router } = renderLesson(`/hsk/1/topics/${middle.id}`);
  expect(screen.getByRole('heading', { name: middle.title })).toBeTruthy();
  expect(screen.getByRole('link', { name: t.prev })).toBeTruthy();
  expect(screen.getByRole('link', { name: t.next })).toBeTruthy();
  fireEvent.click(
    screen.getByRole('button', { name: new RegExp(t.exercises.write.title) }),
  );
  expect(router.state.location.pathname).toBe(
    `/hsk/1/topics/${middle.id}/write`,
  );
  cleanup();

  const again = renderLesson(`/hsk/1/topics/${middle.id}`);
  fireEvent.click(
    screen.getByRole('button', { name: new RegExp(t.exercises.meaning.title) }),
  );
  expect(again.router.state.location.pathname).toBe(
    `/hsk/1/topics/${middle.id}/meaning`,
  );
});

it('hides the missing neighbour and an empty word list', () => {
  renderLesson(`/hsk/1/topics/${lessons[0]!.id}`);
  expect(screen.queryByRole('link', { name: t.prev })).toBeNull();
  expect(screen.getByRole('link', { name: t.next })).toBeTruthy();
  cleanup();

  renderLesson(`/hsk/1/topics/${lessons.at(-1)!.id}`);
  expect(screen.getByRole('link', { name: t.prev })).toBeTruthy();
  expect(screen.queryByRole('link', { name: t.next })).toBeNull();
  cleanup();

  if (withoutWords >= 0) {
    renderLesson(`/hsk/1/topics/${lessons[withoutWords]!.id}`);
    expect(screen.getByText(t.noWords)).toBeTruthy();
    cleanup();
  }
  if (withWords >= 0) {
    renderLesson(`/hsk/1/topics/${lessons[withWords]!.id}`);
    expect(
      screen.getAllByText(lessonWords(HSK1_LEVEL, withWords)[0]!.w).length,
    ).toBeGreaterThan(0);
  }
});

it('sends an unknown level or topic back', () => {
  expect(renderLesson('/hsk/9/topics/1').router.state.location.pathname).toBe(
    '/',
  );
  cleanup();
  expect(renderLesson('/hsk/1/topics/999').router.state.location.pathname).toBe(
    '/hsk/1',
  );
});
