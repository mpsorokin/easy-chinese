// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  _seedProgress,
  getProgress,
} from '@/entities/practice/model/progressStore.ts';
import { classLesson } from '@/entities/class-lesson/index.ts';
import { pendingItems } from '@/entities/practice/index.ts';
import { lessonUnit } from '@/features/journey/index.ts';
import { classMistakesPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/en.ts';
import { stubDialog } from '@/shared/lib/test/dom.ts';
import { renderRoute } from '@/shared/lib/test/router.tsx';
import { AUTO_NEXT_MS } from '@/widgets/quiz/ui/QuizRunner.tsx';
import ClassMistakesPage from './MistakesPage.tsx';

// Plain questions named by word and type of exercise, so the order can be followed.
vi.mock('@/pages/mistakes/model/wordDrill.ts', async (original) => ({
  ...(await original<object>()),
  wordQuestion: (mode: string, { w }: { w: string }) => ({
    kind: 'choice',
    prompt: `${w}:${mode}`,
    options: ['right', 'wrong', 'other', 'another'],
    answer: 0,
    reveal: w,
    item: w,
  }),
}));

const path = classMistakesPath(5);
const renderPage = (entry: string) =>
  renderRoute(
    [
      {
        path: '/my-classes/:lesson/practice/mistakes/:format?',
        element: <ClassMistakesPage />,
      },
    ],
    entry,
  );
const answer = (option: 'right' | 'wrong') => {
  fireEvent.click(screen.getByRole('button', { name: option }));
  if (option === 'right')
    act(() => {
      vi.advanceTimersByTime(AUTO_NEXT_MS);
    });
  else fireEvent.click(screen.getByRole('button', { name: t.nextArrow }));
};
const MODES = ['zh-en', 'en-zh', 'listen-zh', 'listen-en', 'pronunciation'];
const prompt = () => document.querySelector('.quiz-prompt-text')!.textContent;
const progressLine = () =>
  document.querySelector('.quiz-head .mistakes-context')?.textContent;
// Eleven words of lesson 5, the longest waiting first.
const words = lessonUnit(classLesson('5')!)
  .words.slice(0, 11)
  .map(({ w }) => w);
const seedWords = (list: readonly string[]) =>
  _seedProgress({
    mistakes: Object.fromEntries(list.map((w, at) => [`class:5:${w}`, { at }])),
  });
const pending = () => pendingItems(getProgress().mistakes, 'class:5');

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.useRealTimers();
});

it('lists the words of a class once, also those stored in the older form', () => {
  // As stored before, with a reason and a format.
  const old = (item: string) => ({
    at: 0,
    item,
    format: 'meaning',
    reason: 'legacy',
    source: 'class:5',
  });
  localStorage.setItem(
    'hanzi:progress',
    JSON.stringify({
      version: 2,
      chars: {},
      lessons: {},
      mistakes: {
        'legacy:class:5:做': old('做'),
        'legacy:class:5:大夫': old('大夫'),
        'legacy:class:5:职业': old('职业'),
      },
    }),
  );
  const { router } = renderPage(path);
  expect(
    within(screen.getByRole('list'))
      .getAllByRole('listitem')
      .map((li) => li.querySelector('strong')?.textContent),
  ).toEqual(['做', '大夫', '职业']);
  fireEvent.click(
    screen.getByRole('link', { name: new RegExp(t.mistakes.drill) }),
  );
  expect(router.state.location.pathname).toBe(`${path}/drill`);
  expect(progressLine()).toBe(t.mistakes.drillProgress(1, 1, 0, 3));
});

it('lists eleven words as queues of six and five', () => {
  seedWords(words);
  renderPage(path);
  const queue = (k: number) =>
    screen
      .getByRole('region', { name: t.mistakes.queueN(k) })
      .querySelectorAll('li').length;
  expect([queue(1), queue(2)]).toEqual([6, 5]);
});

it('asks a queue in random order and takes a word off with its last exercise', () => {
  seedWords(words);
  renderPage(`${path}/drill`);
  expect(progressLine()).toBe(t.mistakes.drillProgress(1, 2, 0, 6));

  const first = words.slice(0, 6);
  const left = new Set(first.flatMap((w) => MODES.map((m) => `${w}:${m}`)));
  const missed = prompt();
  answer('wrong');
  // The missed one is still to be answered, later.
  expect(prompt()).not.toBe(missed);
  const asked: string[] = [];
  while (left.size) {
    const now = prompt();
    asked.push(now);
    expect(left.delete(now)).toBe(true);
    answer('right');
    const waiting = first.filter((w) =>
      [...left].some((key) => key.startsWith(`${w}:`)),
    );
    expect(pending()).toEqual([...waiting, ...words.slice(6)]);
  }
  // Not word by word.
  const changes = asked.filter(
    (key, i) => i > 0 && key.split(':')[0] !== asked[i - 1]!.split(':')[0],
  ).length;
  expect(changes).toBeGreaterThan(5);

  expect(
    screen.getByRole('heading', { name: t.mistakes.queueDone }),
  ).toBeTruthy();
  expect(screen.getByText(t.quizScore(30, 31))).toBeTruthy();
  // The attempt is kept for the printed results, and is no exercise of the lesson.
  expect(getProgress().classPracticeStats).toEqual({
    '5:mistakes:1': {
      tries: [
        {
          stars: 5,
          right: 30,
          total: 31,
          seconds: expect.any(Number),
          at: expect.any(Number),
        },
      ],
    },
  });
  expect(getProgress().classPractice).toBeUndefined();
  expect(getProgress().lastClassPractice).toBeUndefined();

  fireEvent.click(screen.getByRole('button', { name: t.mistakes.nextQueue }));
  expect(progressLine()).toBe(t.mistakes.drillProgress(1, 1, 0, 5));
  for (let i = 0; i < 5 * MODES.length; i++) answer('right');
  expect(
    screen.getByRole('heading', { name: t.mistakes.allDone }),
  ).toBeTruthy();
  expect(pending()).toEqual([]);
  expect(
    getProgress().classPracticeStats?.['5:mistakes:1']?.tries,
  ).toHaveLength(2);
});

it('resumes a queue left midway', () => {
  seedWords(words);
  const { unmount } = renderPage(`${path}/drill`);
  answer('wrong');
  for (let i = 0; i < 3; i++) answer('right');
  const next = prompt();
  unmount();
  renderPage(`${path}/drill`);
  expect(prompt()).toBe(next);
  expect(screen.getByText(t.stepOfTotal(5, 31))).toBeTruthy();
});

it('starts any queue on its own and keeps each one left midway', () => {
  seedWords(words);
  const start = (k: number, name: string) =>
    fireEvent.click(
      within(
        screen.getByRole('region', { name: t.mistakes.queueN(k) }),
      ).getByRole('link', { name }),
    );
  const itemOf = () => prompt().split(':')[0]!;

  let page = renderPage(path);
  start(2, t.mistakes.drillStart);
  expect(progressLine()).toBe(t.mistakes.drillProgress(2, 2, 0, 5));
  expect(words.slice(6)).toContain(itemOf());
  answer('right');
  const second = prompt();
  page.unmount();

  page = renderPage(path);
  start(1, t.mistakes.drillStart);
  expect(words.slice(0, 6)).toContain(itemOf());
  answer('right');
  const first = prompt();
  page.unmount();

  page = renderPage(path);
  start(2, t.mistakes.drillResume);
  expect(prompt()).toBe(second);
  for (let i = 1; i < 5 * MODES.length; i++) answer('right');
  expect(pending()).toEqual(words.slice(0, 6));
  // Next is the other one, where it was left.
  fireEvent.click(screen.getByRole('button', { name: t.mistakes.nextQueue }));
  expect(prompt()).toBe(first);
  expect(page.router.state.location.search).toBe('?queue=1');
});

it('sends a queue the list does not have back to the list', () => {
  seedWords(words);
  const { router } = renderPage(`${path}/drill?queue=3`);
  expect(router.state.location.pathname).toBe(path);
});

it('offers to print the results of the class', () => {
  stubDialog();
  seedWords(words);
  renderPage(path);
  fireEvent.click(screen.getByRole('button', { name: t.results.print }));
  expect(screen.getByRole('dialog').textContent).toContain(
    t.results.hint(t.lessonN(5)),
  );
});

it('sends the older review addresses to the list', () => {
  _seedProgress({ mistakes: { 'class:5:做': { at: 1 } } });
  const { router } = renderPage(`${path}/mixed`);
  expect(router.state.location.pathname).toBe(path);
});
