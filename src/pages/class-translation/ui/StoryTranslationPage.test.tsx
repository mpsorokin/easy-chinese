// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { readingStory } from '@/entities/story/index.ts';
import {
  _resetProgressCache,
  getProgress,
  pendingMistakes,
} from '@/entities/practice/index.ts';
import { storyPractice } from '@/features/story-practice/index.ts';
import { StoryTranslationPage } from './ClassTranslationPage.tsx';

const story = readingStory('my-new-friend')!;

function renderPractice(entry: string) {
  const router = createMemoryRouter(
    [
      {
        path: '/reading/:folder/:story/practice/:direction/:part?',
        element: <StoryTranslationPage />,
      },
      { path: '/reading/:folder/:story', element: <p>menu</p> },
      { path: '/reading/:story?', element: <p>library</p> },
    ],
    { initialEntries: [entry] },
  );
  return { router, ...render(<RouterProvider router={router} />) };
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  _resetProgressCache();
});

it('asks the words of one part and keeps a wrong answer with the story only', () => {
  const { parts } = storyPractice(story);
  expect(parts.length).toBe(2);
  renderPractice('/reading/hsk-0/my-new-friend/practice/zh-en/2');
  const prompt = document.querySelector('.quiz-prompt-text')?.textContent;
  const word = parts[1]!.find((item) => item.w === prompt)!;
  expect(word).toBeTruthy();
  const wrong = [...document.querySelectorAll('.quiz-option')].find(
    (option) => option.textContent !== word.en,
  )!;
  fireEvent.click(wrong);
  const { mistakes } = getProgress();
  expect(pendingMistakes(mistakes, 'story:my-new-friend')).toMatchObject([
    [
      expect.any(String),
      { item: word.w, source: 'story:my-new-friend:zh-en:2' },
    ],
  ]);
  expect(pendingMistakes(mistakes, 'story:my-new-classmate')).toEqual([]);
  expect(pendingMistakes(mistakes, 'class:1')).toEqual([]);
});

it('sends an unknown round to the story menu and a wrong folder to the right one', () => {
  const writing = renderPractice('/reading/hsk-0/my-new-friend/practice/write');
  expect(writing.router.state.location.pathname).toBe(
    '/reading/hsk-0/my-new-friend',
  );
  cleanup();
  const part = renderPractice('/reading/hsk-0/my-new-friend/practice/zh-en/9');
  expect(part.router.state.location.pathname).toBe(
    '/reading/hsk-0/my-new-friend',
  );
  cleanup();
  const folder = renderPractice('/reading/hsk-1/my-new-friend/practice/en-zh');
  expect(folder.router.state.location.pathname).toBe(
    '/reading/hsk-0/my-new-friend/practice/en-zh',
  );
});
