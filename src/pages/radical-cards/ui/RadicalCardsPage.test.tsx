// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { saveItemReviewed } from '@/entities/practice/index.ts';
import { yan } from '@/entities/radical/data/yan.ts';
import { exampleSyllables } from '@/entities/radical/index.ts';
import { stubDialog } from '@/shared/lib/test/dom.ts';
import { seeded } from '@/shared/lib/test/rng.ts';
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
import { reshuffled } from '@/widgets/flashcards/model/order.ts';
import RadicalCardsPage from './RadicalCardsPage.tsx';
import { renderRoute } from '@/shared/lib/test/router.tsx';

function renderCards(entry: string) {
  return renderRoute(
    [
      { path: '/radicals/:radical/cards', element: <RadicalCardsPage /> },
      { path: '/radicals/:radical?', element: <p>radicals</p> },
    ],
    entry,
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const n = yan.chars.length;
// The card is named by its face and described by the hint to tap it.
const card = () =>
  screen.getByRole('button', {
    description: new RegExp(t.flashcards.tapToFlip),
  });
// The pinyin on the front: always there, hidden until asked for.
const frontPinyin = () =>
  card().querySelector('.flashcard-front .flashcard-py')!;
// The order is random: the entry shown is the one whose character is on the front.
const current = () => {
  const c = card().querySelector('.flashcard-char')!.textContent;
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
    screen.getByRole('button', { name: t.flashcards.showPinyin }),
  );
  expect(frontPinyin().textContent).toBe(e.py);
  expect(frontPinyin().classList.contains('is-hidden')).toBe(false);

  fireEvent.click(card());
  expect(card().getAttribute('aria-pressed')).toBe('true');
  expect(screen.getByText(e.en)).toBeTruthy();
  // Turned, only the back is read out.
  expect(
    card().querySelector('.flashcard-front')!.getAttribute('aria-hidden'),
  ).toBe('true');
  const pinyin = screen.getByRole<HTMLButtonElement>('button', {
    name: t.flashcards.hidePinyin,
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
    screen.queryByRole('region', { name: t.flashcards.examples }),
  ).toBeNull();
  fireEvent.click(card());
  const examples = screen.getByRole('region', {
    name: t.flashcards.examples,
  });
  expect(examples.querySelectorAll('li')).toHaveLength(3);
  const words = examples.querySelectorAll('u');
  expect(words.length).toBeGreaterThanOrEqual(3);
  for (const u of words) expect(u.textContent).toBe(e.c);
  expect(examples.querySelector('rt')).toBeNull();
  for (const ex of e.examples) expect(screen.queryByText(ex.en)).toBeNull();
  fireEvent.click(
    screen.getByRole('button', { name: t.flashcards.examplesPinyin }),
  );
  // Pinyin above each character, the English still hidden.
  const first = examples.querySelector('li')!;
  expect(
    [...first.querySelectorAll('rt')].map((rt) => rt.textContent).join(' '),
  ).toBe(exampleSyllables(e.examples[0]!.py).join(' '));
  for (const ex of e.examples) expect(screen.queryByText(ex.en)).toBeNull();
  fireEvent.click(
    screen.getByRole('button', { name: t.flashcards.examplesEnglish }),
  );
  for (const ex of e.examples) {
    expect(screen.getByText(ex.en)).toBeTruthy();
    expect(
      screen.getByRole('button', {
        name: t.flashcards.listenSentence(ex.zh),
      }),
    ).toBeTruthy();
  }
  const sentence = e.examples[1]!.zh;
  fireEvent.click(
    screen.getByRole('button', {
      name: t.flashcards.listenSentence(sentence),
    }),
  );
  expect(speak.mock.calls.at(-1)![0].text).toBe(sentence);
  next();
  expect(
    screen.queryByRole('region', { name: t.flashcards.examples }),
  ).toBeNull();
  fireEvent.click(card());
  const nextExamples = screen.getByRole('region', {
    name: t.flashcards.examples,
  });
  expect(nextExamples.querySelector('rt')).toBeNull();
  for (const ex of current().examples)
    expect(screen.queryByText(ex.en)).toBeNull();
});

it('opens the card of a word tapped in a sentence, and keeps the deck where it is', () => {
  stubDialog();
  renderCards(radicalCardsPath(yan.id));
  const { c } = current();
  fireEvent.click(card());
  const word = document.querySelector('.flashcard-example-button')!;
  fireEvent.click(word);
  const dialog = screen.getByRole('dialog');
  expect(dialog.querySelector('h2')!.textContent).toBe(word.textContent);
  expect(within(dialog).getByText(t.readingListenWord)).toBeTruthy();
  fireEvent.keyDown(dialog, { key: 'ArrowRight' });
  expect(current().c).toBe(c);
});

it('goes through every character once, face up, then starts again', () => {
  renderCards(radicalCardsPath(yan.id));
  const prev = screen.getByRole<HTMLButtonElement>('button', {
    name: t.flashcards.prev,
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
  // jsdom captures only pointers it tracks, and a fired event has none; e2e/radicals.spec.ts
  // swipes with a real one.
  vi.spyOn(Element.prototype, 'setPointerCapture').mockReturnValue(undefined);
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
  return renderRoute(
    [
      { path: '/radicals/:radical/cards', element: <RadicalCardsPage /> },
      { path: '/radicals/:radical/mistakes', element: <p>mistakes</p> },
    ],
    radicalMistakeCardsPath(yan.id),
  );
}

it('flips through only the characters waiting in the mistakes', () => {
  localStorage.clear();
  _resetProgressCache();
  const [first, second] = yan.chars;
  _seedProgress({
    mistakes: {
      [`radical:${yan.id}:${first!.c}`]: { at: 1 },
      [`radical:${yan.id}:${second!.c}`]: { at: 2 },
      [`radical:${yan.id}:${yan.chars[2]!.c}`]: { at: 3, doneAt: 4 },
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

it('keeps the deck it opened when a sync takes a mistake away', () => {
  localStorage.clear();
  _resetProgressCache();
  const key = (c: string) => `radical:${yan.id}:${c}`;
  const chars = yan.chars.slice(0, 3).map(({ c }) => c);
  _seedProgress({
    mistakes: Object.fromEntries(chars.map((c, i) => [key(c), { at: i + 1 }])),
  });
  renderMistakeCards();
  const seen = [current().c];
  act(() => saveItemReviewed(`radical:${yan.id}`, chars[0]!));
  for (let i = 1; i < chars.length; i++) {
    next();
    seen.push(current().c);
  }
  expect(seen.sort()).toEqual([...chars].sort());
});
