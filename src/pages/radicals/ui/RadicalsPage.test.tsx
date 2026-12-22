// @vitest-environment jsdom
import { fireEvent, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import { yan } from '@/entities/radical/data/yan.ts';
import { decomposition } from '@/entities/radical/model/radicals.ts';
import { _seedProgress } from '@/entities/practice/model/progressStore.ts';
import {
  radicalCardsPath,
  radicalMistakesPath,
  radicalPath,
  radicalQuizPath,
  radicalWritePath,
} from '@/shared/config/paths.ts';
import { t } from '@/shared/i18n/en.ts';
import RadicalsPage from './RadicalsPage.tsx';
import { renderRoute } from '@/shared/lib/test/router.tsx';

function renderRadicals(entry: string) {
  return renderRoute(
    [
      { path: '/radicals/:radical/write', element: <p>copybook</p> },
      { path: '/radicals/:radical/quiz/:exercise', element: <p>quiz</p> },
      { path: '/radicals/:radical?', element: <RadicalsPage /> },
      { path: '/', element: <p>home</p> },
    ],
    entry,
  );
}

it('lists the radicals and links to each one', () => {
  renderRadicals('/radicals');
  expect(screen.getByRole('heading', { name: t.radicals })).toBeTruthy();
  expect(screen.getByText(t.radicalsIntro)).toBeTruthy();
  const link = screen.getByRole('link', { name: new RegExp(yan.form) });
  expect(link.getAttribute('href')).toBe(radicalPath(yan.id));
  expect(link.textContent).toContain(yan.py);
  expect(link.textContent).toContain(t.radicalCharCount(yan.chars.length));
  expect(within(link).getByText(t.medals.exercises(0, 4))).toBeTruthy();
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
  expect(screen.getByText(t.radicalExercisesDone(0, 4))).toBeTruthy();
  // The flashcards open from the header and from the first tile, which has a picture.
  const cards = screen.getAllByRole('link', { name: t.radicalCards.title });
  expect(cards.map((link) => link.getAttribute('href'))).toEqual([
    radicalCardsPath(yan.id),
    radicalCardsPath(yan.id),
  ]);
  expect(cards[1]!.querySelector('img')?.getAttribute('src')).toBeTruthy();
  expect(cards[1]!.textContent).toContain(t.radicalCardsHint(yan.chars.length));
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

it.each([
  ['gold', []],
  ['platinum', yan.chars],
] as const)('shows %s on the card', (medal, written) => {
  _seedProgress({
    chars: Object.fromEntries(
      written.map((c) => [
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
  expect(within(link).getByText(t.medals.exercises(4, 4))).toBeTruthy();
  expect(within(link).getByText(t.medals[medal])).toBeTruthy();
});

it('counts the characters waiting in the mistakes', () => {
  _seedProgress({
    mistakes: {
      [`radical:${yan.id}:说`]: { at: 1 },
      [`radical:${yan.id}:话`]: { at: 3 },
      [`radical:${yan.id}:请`]: { at: 3, doneAt: 4 },
    },
  });
  renderRadicals(radicalPath(yan.id));
  expect(
    screen.getByRole('link', {
      name: `${t.classMistakes}: ${t.mistakes.pending(2)}`,
    }),
  ).toBeTruthy();
});
