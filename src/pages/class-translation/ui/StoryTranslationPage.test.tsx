// @vitest-environment jsdom
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { readingStory } from '@/entities/story/index.ts';
import {
  _resetProgressCache,
  dayKey,
  getProgress,
  pendingItems,
} from '@/entities/practice/index.ts';
import { storyPractice } from '@/features/story-practice/index.ts';
import { t } from '@/shared/i18n/en.ts';
import { StoryTranslationPage } from './ClassTranslationPage.tsx';
import { renderRoute } from '@/shared/lib/test/router.tsx';

const story = readingStory('my-new-friend')!;

function renderPractice(entry: string) {
  return renderRoute(
    [
      {
        path: '/reading/:folder/:story/practice/:direction/:part?',
        element: <StoryTranslationPage />,
      },
      { path: '/reading/:folder/:story', element: <p>menu</p> },
      { path: '/reading/:story?', element: <p>library</p> },
    ],
    entry,
  );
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
  expect(pendingItems(mistakes, 'story:my-new-friend')).toEqual([word.w]);
  expect(pendingItems(mistakes, 'story:my-new-classmate')).toEqual([]);
  expect(pendingItems(mistakes, 'class:1')).toEqual([]);
});

it('shows skipped answers in the result and returns to the same story', () => {
  const { router } = renderPractice(
    '/reading/hsk-0/my-new-friend/practice/zh-en/2',
  );
  const words = storyPractice(story).parts[1]!;
  for (let i = 0; i < words.length; i++) {
    fireEvent.click(screen.getByRole('button', { name: t.classAddToMistakes }));
    fireEvent.click(screen.getByRole('button', { name: t.nextArrow }));
  }
  expect(screen.getByText(story.titleZh)).toBeTruthy();
  expect(screen.getByText(t.quizScore(0, words.length))).toBeTruthy();
  expect(
    screen.getByRole('img', { name: t.classJourneyStars(0) }),
  ).toBeTruthy();
  fireEvent.click(document.querySelector('summary')!);
  expect(screen.getAllByRole('listitem')).toHaveLength(words.length);
  expect(screen.getByRole('list').textContent).toContain(t.quizSkipped);
  fireEvent.click(screen.getByRole('button', { name: t.readingBackToStory }));
  expect(router.state.location.pathname).toBe('/reading/hsk-0/my-new-friend');
});

it('counts as practice of the day without planning HSK reviews', () => {
  renderPractice('/reading/hsk-0/my-new-friend/practice/zh-en');
  fireEvent.click(document.querySelector('.quiz-option')!);
  const { daily, history, srs } = getProgress();
  const today = dayKey(Date.now());
  expect(daily).toEqual({ day: today, streak: 1 });
  expect(history?.[today]).toEqual({ chars: 0, answers: 1 });
  expect(srs ?? {}).toEqual({});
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
