// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { createMemoryRouter, RouterProvider } from 'react-router';
import {
  classLessons,
  classTranslationWords,
} from '@/entities/class-lesson/index.ts';
import {
  _resetProgressCache,
  getProgress,
  pendingMistakes,
} from '@/entities/practice/index.ts';
import { t } from '@/shared/i18n/en.ts';
import ClassTranslationPage from './ClassTranslationPage.tsx';

const lesson = classLessons.find(({ id }) => id === 1)!;

function renderPractice(entry: string) {
  const router = createMemoryRouter(
    [
      {
        path: '/my-classes/:lesson/practice/:direction/:part?',
        element: <ClassTranslationPage />,
      },
      { path: '/my-classes/:lesson?', element: <p>catalog</p> },
    ],
    { initialEntries: [entry] },
  );
  return { router, ...render(<RouterProvider router={router} />) };
}

function askedWord() {
  const prompt = document.querySelector('.quiz-prompt-text')?.textContent;
  return classTranslationWords(lesson).find((item) => item.w === prompt)!;
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  _resetProgressCache();
});

it('queues a skipped word immediately and restores its revealed answer only once', () => {
  const entry = '/my-classes/1/practice/zh-en';
  renderPractice(entry);
  const word = askedWord();
  fireEvent.click(screen.getByRole('button', { name: t.classAddToMistakes }));
  expect(screen.getByText(t.classAddedToMistakes)).toBeTruthy();
  expect(
    screen.getByRole('button', { name: word.en }).classList.contains('right'),
  ).toBe(true);
  expect(pendingMistakes(getProgress().mistakes, 'class:1')).toMatchObject([
    [
      expect.any(String),
      { item: word.w, reason: 'skipped', format: 'meaning' },
    ],
  ]);

  cleanup();
  renderPractice(entry);
  expect(screen.getByText(t.classAddedToMistakes)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: t.nextArrow }));
  expect(screen.queryByText(t.classAddedToMistakes)).toBeNull();
  expect(pendingMistakes(getProgress().mistakes, 'class:1')).toHaveLength(1);
});

it('saves a wrong answer without using Add to Mistakes', () => {
  renderPractice('/my-classes/1/practice/zh-en');
  const word = askedWord();
  const wrong = [...document.querySelectorAll('.quiz-option')].find(
    (option) => option.textContent !== word.en,
  )!;
  fireEvent.click(wrong);
  expect(pendingMistakes(getProgress().mistakes, 'class:1')).toMatchObject([
    [expect.any(String), { item: word.w, reason: 'wrong' }],
  ]);
});

it('sends an unknown direction or part back to the lesson', () => {
  const badDirection = renderPractice('/my-classes/1/practice/sideways');
  expect(badDirection.router.state.location.pathname).toBe('/my-classes/1');
  cleanup();

  const badPart = renderPractice('/my-classes/1/practice/zh-en/99');
  expect(badPart.router.state.location.pathname).toBe('/my-classes/1');
});
