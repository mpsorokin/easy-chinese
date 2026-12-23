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
import { classMistakesPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/en.ts';
import { renderRoute } from '@/shared/lib/test/router.tsx';
import { AUTO_NEXT_MS } from '@/widgets/quiz/ui/QuizRunner.tsx';
import ClassMistakesPage from './MistakesPage.tsx';

// Plain questions named by word and type of exercise, so the order can be followed.
vi.mock('@/pages/mistakes/model/wordDrill.ts', () => ({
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
const MODES = [
  'zh-en',
  'en-zh',
  'listen-zh',
  'listen-en',
  'write',
  'pronunciation',
];

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it('lists the words of a class once and takes one off after every type of exercise', () => {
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

  const asked: string[] = [];
  const prompt = () => document.querySelector('.quiz-prompt-text')!.textContent;
  for (let i = 0; i < MODES.length; i++) {
    asked.push(prompt());
    if (i === 1) {
      answer('wrong');
      expect(prompt()).toBe(asked[1]); // the same exercise comes back
    }
    expect(getProgress().mistakes?.['class:5:做']).toEqual({ at: 0 });
    answer('right');
  }
  expect(asked.sort()).toEqual(MODES.map((mode) => `做:${mode}`).sort());
  expect(getProgress().mistakes).toEqual({
    'class:5:做': { at: 0, doneAt: expect.any(Number) },
    'class:5:大夫': { at: 0 },
    'class:5:职业': { at: 0 },
  });
  expect(prompt()).toMatch(/^大夫:/);
});

it('sends the older review addresses to the list', () => {
  _seedProgress({ mistakes: { 'class:5:做': { at: 1 } } });
  const { router } = renderPage(`${path}/mixed`);
  expect(router.state.location.pathname).toBe(path);
});
