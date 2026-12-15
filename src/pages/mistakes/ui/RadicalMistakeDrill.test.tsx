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
import type { Mistake } from '@/entities/practice/index.ts';
import {
  _resetProgressCache,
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
    wordQuestions: (entry: RadicalChar) =>
      steps.map((step) => question(step, entry)),
  };
});

const mistake = (item: string, at: number): Mistake => ({
  source: 'radical:yan:meaning',
  item,
  reason: 'wrong',
  format: 'meaning',
  question: {
    kind: 'choice',
    prompt: item,
    options: ['a', 'b', 'c', 'd'],
    answer: 0,
    reveal: item,
    item,
  },
  at,
});

function renderDrill() {
  const router = createMemoryRouter(
    [
      {
        path: '/radicals/:radical/mistakes/:format?',
        element: <RadicalMistakesPage />,
      },
    ],
    { initialEntries: [radicalMistakeDrillPath('yan')] },
  );
  return { router, ...render(<RouterProvider router={router} />) };
}

const progressLine = () =>
  document.querySelector('.quiz-head .mistakes-context')?.textContent;
const toast = () => document.querySelector('.toast')?.textContent;
const prompt = (text: string) => expect(screen.getByText(text)).toBeTruthy();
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
  localStorage.clear();
  _resetProgressCache();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it('takes each character through every step, repeating a missed one, then moves on', () => {
  _seedProgress({
    mistakes: {
      'a:0': mistake('说', 1),
      'a:1': mistake('话', 2),
      'b:0': mistake('说', 3),
    },
  });
  renderDrill();
  expect(progressLine()).toBe(`说 · ${t.mistakes.drillProgress(1, 2)}`);

  prompt('说:meaning');
  answer('wrong');
  prompt('说:meaning');
  answer('right');
  prompt('说:toChar');
  answer('right');
  prompt('说:listen');
  answer('right');
  prompt('说:listenMeaning');
  // Nothing is closed before the last step.
  expect(getProgress().mistakes?.['a:0']?.reviewedAt).toBeUndefined();
  answer('right');

  expect(toast()).toBe(t.mistakes.wordDone('说'));
  const mistakes = getProgress().mistakes!;
  expect(mistakes['a:0']?.reviewedAt).toBeDefined();
  expect(mistakes['b:0']?.reviewedAt).toBeDefined();
  expect(mistakes['a:1']?.reviewedAt).toBeUndefined();

  prompt('话:meaning');
  expect(progressLine()).toBe(`话 · ${t.mistakes.drillProgress(2, 2)}`);
  for (const step of ['meaning', 'toChar', 'listen', 'listenMeaning']) {
    prompt(`话:${step}`);
    answer('right');
  }
  expect(
    screen.getByRole('heading', { name: t.mistakes.allDone }),
  ).toBeTruthy();
  expect(toast()).toBe(t.mistakes.wordDone('话'));
  act(() => {
    vi.advanceTimersByTime(3_000);
  });
  expect(toast()).toBeUndefined();
  expect(getProgress().mistakes?.['a:1']?.reviewedAt).toBeDefined();
});

it('sends an empty pile back to the mistakes page', () => {
  const { router } = renderDrill();
  expect(router.state.location.pathname).toBe(radicalMistakesPath('yan'));
});

it('offers the drill and the flashcards over the pile, and lists what was worked through', () => {
  _seedProgress({
    mistakes: {
      'a:0': mistake('说', 1),
      'a:1': mistake('说', 2),
      'b:0': { ...mistake('话', 3), reviewedAt: 4 },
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
  expect(screen.queryByText(t.mistakes.modes.mixed)).toBeNull();
  expect(screen.queryByText(t.mistakes.formats)).toBeNull();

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
