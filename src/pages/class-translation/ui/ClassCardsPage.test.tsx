// @vitest-environment jsdom
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import {
  classLessons,
  classTranslationParts,
  classTranslationWords,
  loadClassExamples,
} from '@/entities/class-lesson/index.ts';
import { classCardsPath, classPath } from '@/shared/config/paths.ts';
import { t } from '@/shared/i18n/en.ts';
import { renderRoute } from '@/shared/lib/test/router.tsx';
import ClassCardsPage from './ClassCardsPage.tsx';

// Loaded before the first render, so no page here waits for them.
const classExamples = await loadClassExamples();

const render = (entry: string) =>
  renderRoute(
    [
      { path: '/my-classes/:lesson/cards/:part?', element: <ClassCardsPage /> },
      { path: '/my-classes/:lesson', element: <p>lesson</p> },
      { path: '/my-classes', element: <p>classes</p> },
    ],
    entry,
  );

afterEach(cleanup);

const partsOf = (lesson: (typeof classLessons)[number]) =>
  classTranslationParts(classTranslationWords(lesson));
const lesson = classLessons.find((l) => partsOf(l).length > 1)!;
const parts = partsOf(lesson);
const part = parts.length;
const words = parts[part - 1]!;
const card = () =>
  screen.getByRole('button', {
    description: new RegExp(t.flashcards.tapToFlip),
  });
const current = () => {
  const face = card().querySelector(
    '.flashcard-front .flashcard-char',
  )!.textContent;
  return words.find(({ w }) => w === face)!;
};

it('goes through every word of the part and no others', () => {
  render(classCardsPath(lesson.id, part));
  expect(
    screen
      .getByRole('link', { name: t.classBackToLesson })
      .getAttribute('href'),
  ).toBe(classPath(lesson.id));
  const seen = [current().w];
  for (let i = 1; i < words.length; i++) {
    fireEvent.click(screen.getByRole('button', { name: t.nextArrow }));
    seen.push(current().w);
  }
  expect(new Set(seen).size).toBe(words.length);
  expect(screen.getByRole('button', { name: t.again })).toBeTruthy();
});

it('shows the meaning and four of the sentences with the word underlined on the back', () => {
  render(classCardsPath(lesson.id, part));
  const word = current();
  expect(screen.queryByText(word.en)).toBeNull();
  fireEvent.click(card());
  expect(screen.getByText(word.en)).toBeTruthy();
  const items = screen
    .getByRole('region', { name: t.flashcards.examples })
    .querySelectorAll('li');
  expect(items).toHaveLength(4);
  const sentences = classExamples(word.w, lesson.id).map(({ zh }) => zh);
  const shown = [...items].map(
    (item) => item.querySelector('.flashcard-example-zh')!.textContent,
  );
  expect(new Set(shown).size).toBe(4);
  for (const zh of shown) expect(sentences).toContain(zh);
  items.forEach((item) => {
    const marked = [...item.querySelectorAll('u')]
      .map((u) => u.textContent)
      .join('');
    expect(marked).toBe(word.w);
  });
});

it('sends an unknown part back to the lesson', () => {
  const { router } = render(classCardsPath(lesson.id, part + 1));
  expect(router.state.location.pathname).toBe(classPath(lesson.id));
});

it('sends an unknown class back to the list', () => {
  const { router } = render('/my-classes/999/cards');
  expect(router.state.location.pathname).toBe('/my-classes');
});
