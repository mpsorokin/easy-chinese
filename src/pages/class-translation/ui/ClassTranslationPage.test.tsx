// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { createMemoryRouter, RouterProvider } from 'react-router';
import {
  addClassMistakes,
  classLessons,
  classTranslationWords,
  resetClassMistakes,
} from '@/entities/class-lesson/index.ts';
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

function storedMistakes() {
  return JSON.parse(
    localStorage.getItem('hanzi:classMistakes') ?? '{}',
  ) as Record<string, string[]>;
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  resetClassMistakes();
});

it('adds a correctly answered word to the lesson mistakes', () => {
  renderPractice('/my-classes/1/practice/zh-en');
  const word = askedWord();
  fireEvent.click(screen.getByRole('button', { name: word.en }));
  fireEvent.click(screen.getByRole('button', { name: t.classAddToMistakes }));
  expect(storedMistakes()).toEqual({ 1: [word.w] });
  expect(
    screen
      .getByRole('button', { name: t.classAddedToMistakes })
      .hasAttribute('disabled'),
  ).toBe(true);
});

it('saves a wrong answer without using Add to Mistakes', () => {
  renderPractice('/my-classes/1/practice/zh-en');
  const word = askedWord();
  const wrong = [...document.querySelectorAll('.quiz-option')].find(
    (option) => option.textContent !== word.en,
  )!;
  fireEvent.click(wrong);
  expect(storedMistakes()).toEqual({ 1: [word.w] });
});

it('drops a word once the mistakes round is answered right', () => {
  const word = classTranslationWords(lesson)[0]!;
  addClassMistakes(lesson.id, [word.w]);
  renderPractice('/my-classes/1/practice/mistakes');
  const prompt = document.querySelector('.quiz-prompt-text')?.textContent;
  const answer = prompt === word.w ? word.en : word.w;
  const right = [...document.querySelectorAll('.quiz-option')].find(
    (option) => option.textContent === answer,
  )!;
  fireEvent.click(right);
  expect(storedMistakes()).toEqual({});
});

it('sends an empty mistakes round back to the lesson', () => {
  const { router } = renderPractice('/my-classes/1/practice/mistakes');
  expect(router.state.location.pathname).toBe('/my-classes/1');
});

it('sends an unknown direction or part back to the lesson', () => {
  const badDirection = renderPractice('/my-classes/1/practice/sideways');
  expect(badDirection.router.state.location.pathname).toBe('/my-classes/1');
  cleanup();

  const badPart = renderPractice('/my-classes/1/practice/zh-en/99');
  expect(badPart.router.state.location.pathname).toBe('/my-classes/1');
});
