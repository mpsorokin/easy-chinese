// @vitest-environment jsdom
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { HSK1_LEVEL, lessonWords } from '@/entities/hanzi/model/hsk.ts';
import { t } from '@/shared/i18n/en.ts';
import LessonPage from '@/pages/topic-lesson/ui/LessonPage.tsx';
import * as speech from '@/shared/lib/speech.ts';
import { renderRoute } from '@/shared/lib/test/router.tsx';

const lessons = HSK1_LEVEL.lessons;
const withWords = lessons.findIndex(
  (_, i) => lessonWords(HSK1_LEVEL, i).length > 0,
);
const withoutWords = lessons.findIndex(
  (_, i) => lessonWords(HSK1_LEVEL, i).length === 0,
);

function renderLesson(entry: string) {
  return renderRoute(
    [
      { path: '/hsk/:level/topics/:lesson', element: <LessonPage /> },
      { path: '/', element: <p>home</p> },
      { path: '/hsk/:level', element: <p>level</p> },
      { path: '/hsk/:level/topics/:lesson/write', element: <p>write</p> },
      { path: '/hsk/:level/topics/:lesson/:exercise', element: <p>quiz</p> },
    ],
    entry,
  );
}

it('shows a topic, its neighbours and both ways into practice', () => {
  const middle = lessons[1]!;
  const { router } = renderLesson(`/hsk/1/topics/${middle.id}`);
  expect(screen.getByRole('heading', { name: middle.title })).toBeTruthy();
  expect(screen.getByRole('link', { name: t.prev })).toBeTruthy();
  expect(screen.getByRole('link', { name: t.next })).toBeTruthy();
  fireEvent.click(
    screen.getByRole('link', { name: new RegExp(t.exercises.write.title) }),
  );
  expect(router.state.location.pathname).toBe(
    `/hsk/1/topics/${middle.id}/write`,
  );
  cleanup();

  const again = renderLesson(`/hsk/1/topics/${middle.id}`);
  fireEvent.click(
    screen.getByRole('link', { name: new RegExp(t.exercises.meaning.title) }),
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

it('reads its characters and words aloud', () => {
  vi.spyOn(speech, 'canSpeak').mockReturnValue(true);
  const speak = vi.spyOn(speech, 'speakChinese').mockReturnValue(undefined);
  const lesson = lessons.find((_, i) =>
    lessonWords(HSK1_LEVEL, i).some((w) => w.w.length > 1),
  )!;
  const word = lessonWords(HSK1_LEVEL, lessons.indexOf(lesson)).find(
    (w) => w.w.length > 1,
  )!;
  renderLesson(`/hsk/1/topics/${lesson.id}`);
  for (const text of [lesson.chars[0]!, word.w]) {
    fireEvent.click(
      screen.getAllByRole('button', { name: t.listenCharacter(text) })[0]!,
    );
    expect(speak).toHaveBeenLastCalledWith(text);
  }
  vi.restoreAllMocks();
  cleanup();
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
