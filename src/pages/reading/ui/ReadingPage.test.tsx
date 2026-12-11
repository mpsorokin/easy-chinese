// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, expect, it } from 'vitest';
import {
  readingStories,
  storiesInFolder,
  storyPath,
} from '@/entities/story/model/readingStories.ts';
import { vocabularyEntry } from '@/entities/vocabulary/model/vocabulary.ts';
import ReadingPage, {
  ReadingHskZeroPage,
  StoryTextPage,
} from '@/pages/reading/ui/ReadingPage.tsx';
import { courseLessonPath, readingHskZeroPath } from '@/shared/config/paths.ts';
import { t } from '@/shared/i18n/en.ts';
import { stubDialog } from '@/shared/lib/testDom.ts';

function renderReading(entry: string) {
  const router = createMemoryRouter(
    [
      { path: readingHskZeroPath, element: <ReadingHskZeroPage /> },
      { path: '/reading/:folder/:story', element: <ReadingPage /> },
      { path: '/reading/:folder/:story/read', element: <StoryTextPage /> },
      {
        path: '/reading/:folder/:story/practice/*',
        element: <h1>practice</h1>,
      },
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

it('opens the HSK-0 folder with every story and counts known words', () => {
  const withLessons = readingStories.find((story) => story.lessons)!;
  const word = withLessons.lines
    .flatMap((line) => line.tokens)
    .find((token) => vocabularyEntry(token))!;
  localStorage.setItem('hanzi:vocabulary', JSON.stringify({ [word]: 'known' }));
  renderReading('/reading');
  expect(screen.getByRole('heading', { name: /阅读/ })).toBeTruthy();
  expect(screen.getByRole('link', { name: t.vocabulary })).toBeTruthy();
  expect(screen.queryByRole('listitem')).toBeNull();
  fireEvent.click(screen.getByRole('link', { name: /^HSK-0/ }));
  expect(
    screen.getByRole('heading', { level: 1, name: /^HSK-0/ }),
  ).toBeTruthy();
  expect(screen.queryByRole('heading', { level: 2 })).toBeNull();
  expect(document.querySelector('.reading-card-number')?.textContent).toBe(
    '1.',
  );
  expect(screen.getAllByRole('listitem')).toHaveLength(
    storiesInFolder('hsk-0').length,
  );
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

it('lists the HSK-1 stories and moves one under HSK-0 back to HSK-1', () => {
  renderReading('/reading/hsk-0/a-new-friend-in-shanghai');
  expect(
    screen.getByRole('heading', { level: 1, name: '上海的新朋友' }),
  ).toBeTruthy();
  expect(
    screen.getByRole('link', { name: t.readingHskOne }).getAttribute('href'),
  ).toBe('/reading/hsk-1');
  expect(
    screen
      .getByRole('link', { name: new RegExp(t.readingReadText) })
      .getAttribute('href'),
  ).toBe('/reading/hsk-1/a-new-friend-in-shanghai/read');
});

it('moves an old story link into its HSK folder', () => {
  const story = readingStories.find((item) => item.id === 'my-new-friend')!;
  const href = (link: HTMLElement) => link.getAttribute('href');
  renderReading('/reading/my-new-friend?lesson=2');
  expect(storyPath(story, 2)).toBe('/reading/hsk-0/my-new-friend?lesson=2');
  const back = document.querySelector<HTMLElement>(
    '.story-heading .back-link',
  )!;
  expect(back.textContent).toContain(t.lessonN(2));
  cleanup();
  renderReading('/reading/hsk-1/my-new-friend');
  expect(href(screen.getByRole('link', { name: t.readingHskZero }))).toBe(
    readingHskZeroPath,
  );
});

it('opens a story menu with its text, rounds by part and mistakes', () => {
  renderReading('/reading/hsk-0/my-new-friend');
  const story = readingStories.find((item) => item.id === 'my-new-friend')!;
  const read = screen.getByRole('link', {
    name: new RegExp(t.readingReadText),
  });
  expect(read.getAttribute('href')).toBe('/reading/hsk-0/my-new-friend/read');
  expect(
    screen.getByText(t.readingNewWords(story.newWords!.length)),
  ).toBeTruthy();
  const first = screen.getByRole('link', {
    name: t.classTranslationPart(t.classTranslation['zh-en'], 'I'),
  });
  expect(first.getAttribute('href')).toBe(
    '/reading/hsk-0/my-new-friend/practice/zh-en/1',
  );
  expect(
    screen
      .getByRole('link', {
        name: t.classTranslationPart(t.classPronunciation, 'II'),
      })
      .getAttribute('href'),
  ).toBe('/reading/hsk-0/my-new-friend/practice/pronunciation/2');
  expect(
    document.querySelectorAll('.class-action:not(.class-action-mistakes)'),
  ).toHaveLength(8);
  expect(
    screen
      .getByRole('link', { name: `${t.classMistakes}: ${t.classNoMistakes}` })
      .getAttribute('href'),
  ).toBe('/reading/hsk-0/my-new-friend/practice/mistakes');
  expect(screen.queryByRole('link', { name: /Writing/ })).toBeNull();
});

it('opens a story from a lesson and toggles the readings', () => {
  renderReading('/reading/hsk-0/my-new-friend?lesson=2');
  const menuBack = document.querySelector('.story-heading .back-link')!;
  expect(menuBack.textContent).toContain(t.lessonN(2));
  expect(menuBack.getAttribute('href')).toBe(courseLessonPath('1', 2));
  fireEvent.click(
    screen.getByRole('link', { name: new RegExp(t.readingReadText) }),
  );
  const back = document.querySelector('.story-heading .back-link')!;
  expect(back.getAttribute('href')).toBe(
    '/reading/hsk-0/my-new-friend?lesson=2',
  );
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
  renderReading('/reading/hsk-0/my-new-friend/read?lesson=9');
  expect(
    document.querySelector('.story-heading .back-link')!.getAttribute('href'),
  ).toBe('/reading/hsk-0/my-new-friend');
  cleanup();
  renderReading('/reading/hsk-0/my-new-friend?lesson=9');
  expect(
    screen.getByRole('link', { name: t.readingHskZero }).getAttribute('href'),
  ).toBe(readingHskZeroPath);
});
