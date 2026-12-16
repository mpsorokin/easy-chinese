// @vitest-environment jsdom
import { act, cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { loadQuiz } from '@/entities/practice/index.ts';
import type { Question } from '@/entities/exercise/model/exercises.ts';
import { t } from '@/shared/i18n/en.ts';
import QuizPage from '@/widgets/quiz/ui/QuizPage.tsx';
import { AUTO_NEXT_MS } from '@/widgets/quiz/ui/QuizRunner.tsx';
import { renderRoute } from '@/shared/lib/test/router.tsx';

const choice = (prompt: string): Question => ({
  kind: 'choice',
  prompt,
  options: ['one', 'two', 'three', 'four'],
  answer: 0,
  reveal: prompt,
});

const build = () => [choice('a'), choice('b'), choice('c')];

function renderQuiz() {
  renderRoute(
    [
      {
        path: '/quiz',
        element: (
          <QuizPage session="test" title="Quiz" back="/" build={build} />
        ),
      },
      { path: '/', element: <p>home</p> },
    ],
    '/quiz',
  );
}

const resetButton = () => screen.queryByRole('button', { name: t.quizReset });
const step = () => screen.getByText(/\d+ \/ \d+|\d+ of \d+/).textContent;

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const answerFirst = () => {
  fireEvent.click(screen.getByRole('button', { name: 'one' }));
  act(() => {
    vi.advanceTimersByTime(AUTO_NEXT_MS);
  });
};

it('offers Reset lesson mid-round and starts the round over on confirm', () => {
  renderQuiz();
  expect(resetButton()).toBeNull();
  const first = step();

  answerFirst();
  expect(step()).not.toBe(first);
  expect(loadQuiz('test')?.answers).toHaveLength(1);

  vi.spyOn(window, 'confirm').mockReturnValue(false);
  fireEvent.click(resetButton()!);
  expect(step()).not.toBe(first);

  vi.spyOn(window, 'confirm').mockReturnValue(true);
  fireEvent.click(resetButton()!);
  expect(step()).toBe(first);
  expect(resetButton()).toBeNull();
  expect(loadQuiz('test')?.answers ?? []).toHaveLength(0);
});
