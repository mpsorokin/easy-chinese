// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, expect, it, vi } from 'vitest';
import { yan } from '@/entities/radical/data/yan.ts';
import { exampleSyllables } from '@/entities/radical/index.ts';
import { seeded } from '@/shared/lib/testRng.ts';
import {
  radicalCardsPath,
  radicalMistakeCardsPath,
  radicalMistakesPath,
} from '@/shared/config/paths.ts';
import {
  _resetProgressCache,
  _seedProgress,
} from '@/entities/practice/model/progressStore.ts';
import { t } from '@/shared/i18n/en.ts';
import { reshuffled } from '@/pages/radical-cards/model/order.ts';
import RadicalCardsPage from './RadicalCardsPage.tsx';

function renderCards(entry: string) {
  const router = createMemoryRouter(
    [
      { path: '/radicals/:radical/cards', element: <RadicalCardsPage /> },
      { path: '/radicals/:radical?', element: <p>radicals</p> },
    ],
    { initialEntries: [entry] },
  );
  return { router, ...render(<RouterProvider router={router} />) };
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const n = yan.chars.length;
// The card is named by its face and described by the hint to tap it.
const card = () =>
  screen.getByRole('button', {
    description: new RegExp(t.radicalCards.tapToFlip),
  });
// The pinyin on the front: always there, hidden until asked for.
const frontPinyin = () =>
  card().querySelector('.radical-flashcard-front .radical-flashcard-py')!;
// The order is random: the entry shown is the one whose character is on the front.
const current = () => {
  const c = card().querySelector('.radical-flashcard-char')!.textContent;
  return yan.chars.find((e) => e.c === c)!;
};
const next = () =>
  fireEvent.click(screen.getByRole('button', { name: t.nextArrow }));

it('shows the character first, the pinyin on request and the meaning on the back', () => {
  renderCards(radicalCardsPath(yan.id));
  const e = current();
  expect(screen.getByText(t.stepOfTotal(1, n))).toBeTruthy();
  expect(card().textContent).toContain(e.c);
  expect(frontPinyin().classList.contains('is-hidden')).toBe(true);
  expect(screen.queryByText(e.en)).toBeNull();

  fireEvent.click(
    screen.getByRole('button', { name: t.radicalCards.showPinyin }),
  );
  expect(frontPinyin().textContent).toBe(e.py);
  expect(frontPinyin().classList.contains('is-hidden')).toBe(false);

  fireEvent.click(card());
  expect(card().getAttribute('aria-pressed')).toBe('true');
  expect(screen.getByText(e.en)).toBeTruthy();
  // Turned, only the back is read out.
  expect(
    card()
      .querySelector('.radical-flashcard-front')!
      .getAttribute('aria-hidden'),
  ).toBe('true');
  const pinyin = screen.getByRole<HTMLButtonElement>('button', {
    name: t.radicalCards.hidePinyin,
  });
  expect(pinyin.disabled).toBe(true);
});

it('shows three sentences with only the character underlined once turned', () => {
  const speak = vi.fn<(u: { text: string }) => void>();
  vi.stubGlobal('speechSynthesis', {
    speak,
    cancel: vi.fn(),
    getVoices: () => [],
  });
  vi.stubGlobal(
    'SpeechSynthesisUtterance',
    class {
      lang = '';
      rate = 1;
      constructor(public text: string) {}
    },
  );
  renderCards(radicalCardsPath(yan.id));
  const e = current();
  expect(
    screen.queryByRole('region', { name: t.radicalCards.examples }),
  ).toBeNull();
  fireEvent.click(card());
  const examples = screen.getByRole('region', {
    name: t.radicalCards.examples,
  });
  expect(examples.querySelectorAll('li')).toHaveLength(3);
  const words = examples.querySelectorAll('u');
  expect(words.length).toBeGreaterThanOrEqual(3);
  for (const u of words) expect(u.textContent).toBe(e.c);
  expect(examples.querySelector('rt')).toBeNull();
  for (const ex of e.examples) expect(screen.queryByText(ex.en)).toBeNull();
  fireEvent.click(
    screen.getByRole('button', { name: t.radicalCards.examplesPinyin }),
  );
  // Pinyin above each character, the English still hidden.
  const first = examples.querySelector('li')!;
  expect(
    [...first.querySelectorAll('rt')].map((rt) => rt.textContent).join(' '),
  ).toBe(exampleSyllables(e.examples[0]!.py).join(' '));
  for (const ex of e.examples) expect(screen.queryByText(ex.en)).toBeNull();
  fireEvent.click(
    screen.getByRole('button', { name: t.radicalCards.examplesEnglish }),
  );
  for (const ex of e.examples) {
    expect(screen.getByText(ex.en)).toBeTruthy();
    expect(
      screen.getByRole('button', {
        name: t.radicalCards.listenSentence(ex.zh),
      }),
    ).toBeTruthy();
  }
  const sentence = e.examples[1]!.zh;
  fireEvent.click(
    screen.getByRole('button', {
      name: t.radicalCards.listenSentence(sentence),
    }),
  );
  expect(speak.mock.calls.at(-1)![0].text).toBe(sentence);
  next();
  expect(
    screen.queryByRole('region', { name: t.radicalCards.examples }),
  ).toBeNull();
  fireEvent.click(card());
  const nextExamples = screen.getByRole('region', {
    name: t.radicalCards.examples,
  });
  expect(nextExamples.querySelector('rt')).toBeNull();
  for (const ex of current().examples)
    expect(screen.queryByText(ex.en)).toBeNull();
});

it('goes through every character once, face up, then starts again', () => {
  renderCards(radicalCardsPath(yan.id));
  const prev = screen.getByRole<HTMLButtonElement>('button', {
    name: t.radicalCards.prev,
  });
  expect(prev.disabled).toBe(true);

  const seen = [current().c];
  fireEvent.click(card());
  for (let i = 1; i < n; i++) {
    next();
    expect(card().getAttribute('aria-pressed')).toBe('false');
    seen.push(current().c);
  }
  expect(new Set(seen).size).toBe(n);
  expect(screen.getByText(t.stepOfTotal(n, n))).toBeTruthy();

  fireEvent.keyDown(window, { key: 'ArrowLeft' });
  expect(current().c).toBe(seen[n - 2]);
  fireEvent.keyDown(window, { key: 'ArrowRight' });

  fireEvent.click(screen.getByRole('button', { name: t.again }));
  expect(screen.getByText(t.stepOfTotal(1, n))).toBeTruthy();
});

it('sends an unknown radical back to the list', () => {
  const { router } = renderCards('/radicals/nope/cards');
  expect(router.state.location.pathname).toBe('/radicals');
});

it('shows the pinyin with the P key on any keyboard layout', () => {
  renderCards(radicalCardsPath(yan.id));
  // The P key on a Russian layout types 'з'.
  fireEvent.keyDown(window, { key: 'з', code: 'KeyP' });
  expect(frontPinyin().classList.contains('is-hidden')).toBe(false);
  // Held down, it does not toggle back and forth.
  fireEvent.keyDown(window, { key: 'з', code: 'KeyP', repeat: true });
  expect(frontPinyin().classList.contains('is-hidden')).toBe(false);
  fireEvent.keyDown(window, { key: 'p', code: 'KeyP' });
  expect(frontPinyin().classList.contains('is-hidden')).toBe(true);
});

it('moves on a swipe and still turns on the next tap when no click followed it', () => {
  renderCards(radicalCardsPath(yan.id));
  const first = current().c;
  // A swipe to the left that the browser ends without a click.
  fireEvent.pointerDown(card(), { clientX: 200, clientY: 100 });
  fireEvent.pointerUp(card(), { clientX: 100, clientY: 105 });
  expect(current().c).not.toBe(first);
  expect(screen.getByText(t.stepOfTotal(2, n))).toBeTruthy();
  // The next tap turns the card.
  fireEvent.pointerDown(card(), { clientX: 150, clientY: 100 });
  fireEvent.pointerUp(card(), { clientX: 150, clientY: 100 });
  fireEvent.click(card());
  expect(card().getAttribute('aria-pressed')).toBe('true');
});

it('never starts a new round with the card the last one ended on', () => {
  const order = [0, 1, 2, 3, 4];
  for (let seed = 0; seed < 200; seed++) {
    const next = reshuffled(order, seeded(seed));
    expect(next[0]).not.toBe(order.at(-1));
    expect([...next].sort()).toEqual(order);
  }
});

function renderMistakeCards() {
  const router = createMemoryRouter(
    [
      { path: '/radicals/:radical/cards', element: <RadicalCardsPage /> },
      { path: '/radicals/:radical/mistakes', element: <p>mistakes</p> },
    ],
    { initialEntries: [radicalMistakeCardsPath(yan.id)] },
  );
  return { router, ...render(<RouterProvider router={router} />) };
}

const pending = (item: string, at: number) => ({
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

it('flips through only the characters waiting in the mistakes', () => {
  localStorage.clear();
  _resetProgressCache();
  const [first, second] = yan.chars;
  _seedProgress({
    mistakes: {
      'a:0': pending(first!.c, 1),
      'a:1': pending(second!.c, 2),
      'a:2': { ...pending(yan.chars[2]!.c, 3), reviewedAt: 4 },
    },
  });
  renderMistakeCards();
  expect(screen.getByText(t.stepOfTotal(1, 2))).toBeTruthy();
  const seen = [current().c];
  next();
  seen.push(current().c);
  expect(seen.sort()).toEqual([first!.c, second!.c].sort());
  expect(
    screen.getByRole('link', { name: t.classMistakes }).getAttribute('href'),
  ).toBe(radicalMistakesPath(yan.id));
});

it('sends an empty mistakes deck back to the mistakes page', () => {
  localStorage.clear();
  _resetProgressCache();
  const { router } = renderMistakeCards();
  expect(router.state.location.pathname).toBe(radicalMistakesPath(yan.id));
});
