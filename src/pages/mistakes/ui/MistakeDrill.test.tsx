// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { RadicalChar } from '@/entities/radical/index.ts';
import {
  _seedProgress,
  getProgress,
} from '@/entities/practice/model/progressStore.ts';
import {
  radicalMistakeCardsPath,
  radicalMistakeDrillPath,
  radicalMistakesPath,
} from '@/shared/config/paths.ts';
import { t } from '@/shared/i18n/en.ts';
import { AUTO_NEXT_MS } from '@/widgets/quiz/ui/QuizRunner.tsx';
import { RadicalMistakesPage } from './MistakesPage.tsx';
import { renderRoute } from '@/shared/lib/test/router.tsx';

// Plain questions named by character and step, so the order can be followed.
vi.mock('@/pages/mistakes/model/radicalDrill.ts', () => {
  const steps = ['meaning', 'toChar', 'listen', 'listenMeaning'] as const;
  const question = (step: string, entry: RadicalChar) => ({
    kind: 'choice',
    prompt: `${entry.c}:${step}`,
    options: ['right', 'wrong', 'other', 'another'],
    answer: 0,
    reveal: `${entry.c} reveal`,
    item: entry.c,
    step,
  });
  return {
    DRILL_STEPS: steps,
    stepQuestion: question,
  };
});

function renderDrill() {
  return renderRoute(
    [
      {
        path: '/radicals/:radical/mistakes/:format?',
        element: <RadicalMistakesPage />,
      },
    ],
    radicalMistakeDrillPath('yan'),
  );
}

const progressLine = () =>
  document.querySelector('.quiz-head .mistakes-context')?.textContent;
const toast = () => document.querySelector('.toast')?.textContent;
const answer = (option: 'right' | 'wrong') => {
  fireEvent.click(screen.getByRole('button', { name: option }));
  if (option === 'right')
    act(() => {
      vi.advanceTimersByTime(AUTO_NEXT_MS);
    });
  else fireEvent.click(screen.getByRole('button', { name: t.nextArrow }));
};

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it('takes a character off once every step is right, a missed one repeated', () => {
  _seedProgress({
    mistakes: {
      'radical:yan:说': { at: 1 },
      'radical:yan:话': { at: 2 },
    },
  });
  renderDrill();
  expect(progressLine()).toBe(t.mistakes.drillProgress(1, 1, 0, 2));
  const left = new Set(
    ['说', '话'].flatMap((c) =>
      ['meaning', 'toChar', 'listen', 'listenMeaning'].map((s) => `${c}:${s}`),
    ),
  );
  const isDone = (c: string) =>
    getProgress().mistakes?.[`radical:yan:${c}`]?.doneAt !== undefined;
  const asked = () => document.querySelector('.quiz-prompt-text')!.textContent;

  answer('wrong');
  while (left.size) {
    const now = asked();
    expect(left.delete(now)).toBe(true);
    answer('right');
    for (const c of ['说', '话'])
      expect(isDone(c)).toBe(![...left].some((key) => key.startsWith(c)));
    const c = now[0]!;
    if (isDone(c)) expect(toast()).toBe(t.mistakes.wordDone(c));
  }
  expect(
    screen.getByRole('heading', { name: t.mistakes.allDone }),
  ).toBeTruthy();
  act(() => {
    vi.advanceTimersByTime(3_000);
  });
  expect(toast()).toBeUndefined();
  // The finished queue is kept for the statistics.
  expect(getProgress().exerciseStats?.['radical:yan:mistakes']?.tries).toEqual([
    expect.objectContaining({ at: expect.any(Number) }),
  ]);
});

it('sends an empty pile back to the mistakes page', () => {
  const { router } = renderDrill();
  expect(router.state.location.pathname).toBe(radicalMistakesPath('yan'));
});

it('offers the drill and the flashcards over the pile, and lists what was worked through', () => {
  _seedProgress({
    mistakes: {
      'radical:yan:说': { at: 1 },
      'radical:yan:话': { at: 3, doneAt: 4 },
    },
  });
  const router = createMemoryRouter(
    [
      {
        path: '/radicals/:radical/mistakes/:format?',
        element: <RadicalMistakesPage />,
      },
    ],
    { initialEntries: [radicalMistakesPath('yan')] },
  );
  render(<RouterProvider router={router} />);
  expect(
    screen
      .getByRole('link', { name: new RegExp(t.mistakes.drill) })
      .getAttribute('href'),
  ).toBe(radicalMistakeDrillPath('yan'));
  expect(
    screen
      .getByRole('link', { name: new RegExp(t.mistakes.cards) })
      .getAttribute('href'),
  ).toBe(radicalMistakeCardsPath('yan'));

  const queue = screen.getByRole('region', {
    name: `${t.mistakes.queue} 1`,
  });
  expect(queue.querySelectorAll('li')).toHaveLength(1);
  expect(queue.textContent).toContain('说');
  const worked = screen.getByRole('region', {
    name: `${t.mistakes.worked} 1`,
  });
  expect(worked.textContent).toContain('话');
  expect(worked.textContent).not.toContain('说');
  expect(queue.textContent).toContain('shuō');
  expect(queue.textContent).toContain('to speak, to say');
  const toggle = screen.getByRole('button', {
    name: `${t.mistakes.worked} 1`,
  });
  fireEvent.click(toggle);
  expect(toggle.getAttribute('aria-expanded')).toBe('false');
  expect(worked.querySelector('li')).toBeNull();
  expect(queue.querySelectorAll('li')).toHaveLength(1);
  fireEvent.click(toggle);
  expect(worked.textContent).toContain('话');
});
