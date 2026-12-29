// @vitest-environment jsdom
import { act, cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  getProgress,
  loadQuiz,
  onFinished,
  saveQuiz,
} from '@/entities/practice/index.ts';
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

function renderQuiz(onFinish?: (...args: unknown[]) => void) {
  renderRoute(
    [
      {
        path: '/quiz',
        element: (
          <QuizPage
            session="test"
            title="Quiz"
            back="/"
            build={build}
            onFinish={onFinish}
          />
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
  localStorage.clear();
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

const wait = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });
const show = (state: 'hidden' | 'visible') => {
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state);
  fireEvent(document, new Event('visibilitychange'));
};

it('times a round from start to finish, only while it is on screen', () => {
  const onFinish = vi.fn();
  renderQuiz(onFinish);
  wait(10_000 - AUTO_NEXT_MS);
  answerFirst(); // 10 s
  show('hidden');
  wait(600_000);
  show('visible');
  wait(5_000);

  // Left between two answers and resumed a day later.
  cleanup();
  expect(loadQuiz('test')?.elapsed).toBe(15_000);
  vi.advanceTimersByTime(86_400_000);
  renderQuiz(onFinish);
  wait(20_000 - AUTO_NEXT_MS);
  answerFirst(); // 35 s
  wait(30_000);
  answerFirst();

  expect(onFinish).toHaveBeenCalledTimes(1);
  expect(onFinish).toHaveBeenCalledWith(3, 5, {
    right: 3,
    total: 3,
    seconds: 65,
  });
  expect(screen.getByText('1:05')).toBeTruthy();
  wait(30_000);
  expect(screen.getByText('1:05')).toBeTruthy();
  expect(screen.getByText(t.quizScore(3, 3))).toBeTruthy();
  expect(screen.getByText('100%')).toBeTruthy();
  expect(
    screen.getByRole('img', { name: t.classJourneyStars(5) }),
  ).toBeTruthy();
  cleanup();
  expect(loadQuiz('test')).toBeUndefined();
});

it('announces a finished round once, after its results are saved', () => {
  const events: string[] = [];
  const stop = onFinished((what) => events.push(what));
  renderQuiz(() => events.push('saved'));
  answerFirst();
  answerFirst();
  expect(events).toEqual([]);
  answerFirst();
  expect(events).toEqual(['saved', 'round']);
  stop();
});

it('starts the time over with Reset lesson', () => {
  const onFinish = vi.fn();
  renderQuiz(onFinish);
  wait(60_000);
  answerFirst();
  vi.spyOn(window, 'confirm').mockReturnValue(true);
  fireEvent.click(resetButton()!);
  wait(9_000 - 2 * AUTO_NEXT_MS);
  answerFirst();
  answerFirst();
  fireEvent.click(screen.getByRole('button', { name: 'one' }));
  expect(onFinish.mock.lastCall?.[2]).toMatchObject({ seconds: 9 });
});

it('gives no time for a round begun before it was measured', () => {
  saveQuiz('test', build(), [{ right: true, reveal: 'a' }], 'old');
  const onFinish = vi.fn();
  renderQuiz(onFinish);
  answerFirst();
  answerFirst();
  expect(onFinish).toHaveBeenCalledWith(3, 5, { right: 3, total: 3 });
  expect(screen.getByText('—')).toBeTruthy();
});

it('waits for feedback, lists missed answers, retries and exits', () => {
  renderQuiz();
  const miss = () => {
    fireEvent.click(screen.getByRole('button', { name: 'two' }));
    expect(screen.queryByText(t.round.title)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: t.nextArrow }));
  };
  miss();
  miss();
  miss();
  expect(screen.getByRole('heading', { name: t.quizDone(0) })).toBeTruthy();
  expect(screen.getByText(t.quizScore(0, 3))).toBeTruthy();
  expect(screen.getByText('0%')).toBeTruthy();
  const summary = document.querySelector('summary')!;
  fireEvent.click(summary);
  expect(screen.getByRole('list').textContent).toBe('abc');
  fireEvent.click(screen.getByRole('button', { name: t.round.retry }));
  expect(step()).toBe('1 / 3');
  answerFirst();
  answerFirst();
  answerFirst();
  expect(document.querySelector('summary')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: t.quizToLesson }));
  expect(screen.getByText('home')).toBeTruthy();
});

it('returns to the feedback that was not left, and counts its answer once', () => {
  const onFinish = vi.fn();
  renderQuiz(onFinish);
  fireEvent.click(screen.getByRole('button', { name: 'two' }));
  const answered = getProgress();
  cleanup();

  renderQuiz(onFinish);
  expect(step()).toBe('1 / 3');
  expect(screen.getByText(t.quizWrong)).toBeTruthy();
  expect(
    screen.getByRole('button', { name: 'two' }).classList.contains('wrong'),
  ).toBe(true);
  // Another option does not change it.
  fireEvent.click(screen.getByRole('button', { name: 'one' }));
  expect(loadQuiz('test')?.answers).toHaveLength(1);
  expect(getProgress()).toEqual(answered);

  fireEvent.click(screen.getByRole('button', { name: t.nextArrow }));
  cleanup();
  renderQuiz(onFinish);
  expect(step()).toBe('2 / 3');
  answerFirst();
  // The score is there with the last answer: nothing of the round is left to resume.
  fireEvent.click(screen.getByRole('button', { name: 'two' }));
  expect(onFinish).toHaveBeenCalledOnce();
  expect(onFinish.mock.lastCall?.[2]).toMatchObject({ right: 1, total: 3 });
  expect(loadQuiz('test')).toBeUndefined();
});

it('puts the mistakes of an exam on the list only at its end', () => {
  const items = ['spot-1', 'spot-2', 'spot-3'];
  renderRoute(
    [
      {
        path: '/quiz',
        element: (
          <QuizPage
            session="grammar:unit-1:boss:1"
            title="Boss"
            back="/"
            build={() => items.map((item) => ({ ...choice(item), item }))}
            mistakes
            exam
          />
        ),
      },
      { path: '/', element: <p>home</p> },
    ],
    '/quiz',
  );
  const pick = (name: string) =>
    fireEvent.click(screen.getByRole('button', { name }));
  pick('two');
  pick('one');
  expect(getProgress().mistakes ?? {}).toEqual({});
  pick('three');
  expect(Object.keys(getProgress().mistakes ?? {})).toEqual([
    'grammar:unit-1:spot-1',
    'grammar:unit-1:spot-3',
  ]);
});
