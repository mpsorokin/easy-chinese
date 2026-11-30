// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { readingStories } from '@/entities/story/model/readingStories.ts';
import { vocabularyEntry } from '@/entities/vocabulary/model/vocabulary.ts';
import ReadingPage from '@/pages/reading/ui/ReadingPage.tsx';
import { courseLessonPath } from '@/shared/config/paths.ts';
import { t } from '@/shared/i18n/en.ts';
import { stubDialog } from '@/shared/lib/testDom.ts';

function renderReading(entry: string) {
  const router = createMemoryRouter(
    [
      { path: '/reading/:story?', element: <ReadingPage /> },
      { path: '/hsk/:level/lessons/:lesson', element: <h1>lesson</h1> },
    ],
    { initialEntries: [entry] },
  );
  return render(<RouterProvider router={router} />);
}

beforeEach(() => {
  localStorage.clear();
  stubDialog();
});
afterEach(cleanup);

it('groups the stories and counts known words', () => {
  const withLessons = readingStories.find((story) => story.lessons)!;
  const word = withLessons.lines
    .flatMap((line) => line.tokens)
    .find((token) => vocabularyEntry(token))!;
  localStorage.setItem('hanzi:vocabulary', JSON.stringify({ [word]: 'known' }));
  renderReading('/reading');
  expect(screen.getByRole('heading', { name: /阅读/ })).toBeTruthy();
  expect(screen.getByRole('link', { name: t.vocabulary })).toBeTruthy();
  expect(screen.getByRole('heading', { name: /Friends & plans/ })).toBeTruthy();
  const ranged = screen.getByRole('link', {
    name: new RegExp(withLessons.titleEn),
  });
  expect(ranged.textContent).toContain(
    t.readingLessons(...withLessons.lessons!),
  );
  const day = readingStories.find((story) => story.id === 'my-day')!;
  const daily = screen.getByRole('link', { name: new RegExp(day.titleEn) });
  expect(daily.textContent).toContain(day.level);
  expect(daily.textContent).not.toContain('HSK Lessons');
});

it('sends an unknown story back to the library', () => {
  renderReading('/reading/no-such-story');
  expect(screen.getByRole('heading', { name: /阅读/ })).toBeTruthy();
});

it('opens a story from a lesson and toggles the readings', () => {
  renderReading('/reading/my-new-friend?lesson=2');
  const back = document.querySelector('.story-heading .back-link')!;
  expect(back.textContent).toContain(t.lessonN(2));
  expect(back.getAttribute('href')).toBe(courseLessonPath('1', 2));
  fireEvent.click(screen.getByRole('button', { name: t.readingPinyin }));
  expect(screen.getByText(/Wǒ de xīn péngyou/)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: t.readingEnglish }));
  expect(screen.getByText('Today is Monday.')).toBeTruthy();
  const word = document.querySelector<HTMLButtonElement>('.story-word');
  expect(word).toBeTruthy();
  fireEvent.click(word!);
  expect(screen.getByRole('dialog')).toBeTruthy();
});

it('ignores a lesson number outside the story', () => {
  renderReading('/reading/my-new-friend?lesson=9');
  expect(
    screen.getByRole('link', { name: t.reading }).getAttribute('href'),
  ).toBe('/reading');
});
