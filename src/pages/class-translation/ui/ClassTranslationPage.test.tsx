// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { createMemoryRouter, RouterProvider } from 'react-router';
import {
  classLessons,
  classTranslationWords,
  resetClassMistakes,
} from '@/entities/class-lesson/index.ts';
import ClassTranslationPage from './ClassTranslationPage.tsx';

afterEach(() => {
  cleanup();
  localStorage.clear();
  resetClassMistakes();
});

it('adds a correctly answered word to the lesson mistakes', () => {
  const lesson = classLessons.find(({ id }) => id === 1)!;
  const router = createMemoryRouter(
    [
      {
        path: '/my-classes/:lesson/practice/:direction',
        element: <ClassTranslationPage />,
      },
    ],
    { initialEntries: ['/my-classes/1/practice/zh-en'] },
  );
  render(<RouterProvider router={router} />);
  const prompt = document.querySelector('.quiz-prompt-text')?.textContent;
  const word = classTranslationWords(lesson).find((item) => item.w === prompt)!;
  fireEvent.click(screen.getByRole('button', { name: word.en }));
  fireEvent.click(screen.getByRole('button', { name: 'Add to Mistakes' }));
  expect(
    JSON.parse(localStorage.getItem('hanzi:classMistakes') ?? '{}'),
  ).toEqual({ 1: [word.w] });
  expect(
    screen
      .getByRole('button', { name: 'Added to Mistakes' })
      .hasAttribute('disabled'),
  ).toBe(true);
});
