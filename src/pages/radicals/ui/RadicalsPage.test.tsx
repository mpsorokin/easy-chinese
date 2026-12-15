// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { yan } from '@/entities/radical/data/yan.ts';
import { decomposition } from '@/entities/radical/model/radicals.ts';
import {
  _resetProgressCache,
  _seedProgress,
} from '@/entities/practice/model/progressStore.ts';
import {
  radicalCardsPath,
  radicalMistakesPath,
  radicalPath,
  radicalQuizPath,
  radicalWritePath,
} from '@/shared/config/paths.ts';
import { t } from '@/shared/i18n/en.ts';
import RadicalsPage from './RadicalsPage.tsx';

function renderRadicals(entry: string) {
  const router = createMemoryRouter(
    [
      { path: '/radicals/:radical/write', element: <p>copybook</p> },
      { path: '/radicals/:radical/quiz/:exercise', element: <p>quiz</p> },
      { path: '/radicals/:radical?', element: <RadicalsPage /> },
      { path: '/', element: <p>home</p> },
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

it('lists the radicals and links to each one', () => {
  renderRadicals('/radicals');
  expect(screen.getByRole('heading', { name: t.radicals })).toBeTruthy();
  expect(screen.getByText(t.radicalsIntro)).toBeTruthy();
  const link = screen.getByRole('link', { name: new RegExp(yan.form) });
  expect(link.getAttribute('href')).toBe(radicalPath(yan.id));
  expect(link.textContent).toContain(yan.py);
  expect(link.textContent).toContain(t.radicalCharCount(yan.chars.length));
  expect(within(link).getByText(t.exercisesDone(0, 5))).toBeTruthy();
  expect(link.className).not.toContain('done');
});

it('shows a radical, its characters and its exercises', () => {
  renderRadicals(radicalPath(yan.id));
  expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(
    yan.form,
  );
  expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(
    yan.py,
  );
  expect(screen.getByText(t.radicalChars(yan.chars.length))).toBeTruthy();
  const first = yan.chars[0]!;
  expect(screen.getByText(decomposition(yan, first))).toBeTruthy();
  expect(screen.getByText(first.py)).toBeTruthy();
  expect(screen.getByText(first.en)).toBeTruthy();
  expect(document.querySelector('.lesson-stars')).toBeNull();
  for (const ex of [
    'write',
    'meaning',
    'toChar',
    'listen',
    'listenMeaning',
  ] as const) {
    const tile = screen.getByRole('link', {
      name: new RegExp(t.exercises[ex].title),
    });
    // Every tile has its picture.
    expect(tile.querySelector('img')?.getAttribute('src')).toBeTruthy();
  }
  expect(screen.getByText(t.writeProgress(0, yan.chars.length))).toBeTruthy();
  expect(
    screen.queryByRole('link', {
      name: new RegExp(t.exercises.pinyin.title),
    }),
  ).toBeNull();
  expect(screen.getByText(t.radicalExercisesDone(0, 5))).toBeTruthy();
  expect(
    screen
      .getByRole('link', { name: t.radicalCards.title })
      .getAttribute('href'),
  ).toBe(radicalCardsPath(yan.id));
  expect(
    screen
      .getByRole('link', { name: `${t.classMistakes}: ${t.classNoMistakes}` })
      .getAttribute('href'),
  ).toBe(radicalMistakesPath(yan.id));
});

it('sends an unknown radical back to the list', () => {
  const { router } = renderRadicals('/radicals/nope');
  expect(router.state.location.pathname).toBe('/radicals');
  expect(screen.getByRole('heading', { name: t.radicals })).toBeTruthy();
});

it('opens the copybook on the first character not written yet', () => {
  _seedProgress({
    chars: { 说: { best: 1, attempts: 1, mistakes: 0, lastAt: 1 } },
  });
  const { router } = renderRadicals(radicalPath(yan.id));
  const write = screen.getByRole('link', {
    name: new RegExp(t.exercises.write.title),
  });
  expect(write.getAttribute('aria-description')).toBe('0 out of 5 stars');
  fireEvent.click(write);
  expect(router.state.location.pathname).toBe(radicalWritePath(yan.id));
  expect(router.state.location.state).toEqual({ start: '话' });
});

it('opens a quiz for the other exercises', () => {
  const { router } = renderRadicals(radicalPath(yan.id));
  fireEvent.click(
    screen.getByRole('link', {
      name: new RegExp(t.exercises.meaning.title),
    }),
  );
  expect(router.state.location.pathname).toBe(
    radicalQuizPath(yan.id, 'meaning'),
  );
});

it('marks the card done when every exercise has passed', () => {
  _seedProgress({
    chars: Object.fromEntries(
      yan.chars.map((c) => [
        c.c,
        { best: 3, attempts: 1, mistakes: 0, lastAt: 1 },
      ]),
    ),
    lessons: {
      'radical:yan': {
        meaning: { best: 3, at: 1 },
        toChar: { best: 3, at: 1 },
        listen: { best: 3, at: 1 },
        listenMeaning: { best: 3, at: 1 },
      },
    },
  });
  renderRadicals('/radicals');
  const link = screen.getByRole('link', { name: new RegExp(yan.form) });
  expect(link.className).toContain('done');
  expect(screen.getByText(t.exercisesDone(5, 5))).toBeTruthy();
});

it('counts the characters waiting in the mistakes, each once', () => {
  const entry = (item: string, at: number) => ({
    source: `radical:${yan.id}:meaning`,
    item,
    reason: 'wrong' as const,
    format: 'meaning' as const,
    question: {
      kind: 'choice' as const,
      prompt: item,
      options: ['a', 'b', 'c', 'd'],
      answer: 0,
      reveal: item,
      item,
    },
    at,
  });
  _seedProgress({
    mistakes: {
      'a:0': entry('说', 1),
      'b:0': entry('说', 2),
      'b:1': entry('话', 3),
    },
  });
  renderRadicals(radicalPath(yan.id));
  expect(
    screen.getByRole('link', {
      name: `${t.classMistakes}: ${t.mistakes.pending(2)}`,
    }),
  ).toBeTruthy();
});
