// @vitest-environment jsdom
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { getProgress, updateProgress } from '@/entities/practice/index.ts';
import { vocabulary } from '@/entities/vocabulary/index.ts';
import { CheckTranslationPage } from '@/pages/class-translation/index.ts';
import ChecksPage, { CheckPage } from '@/pages/words/checks/index.ts';
import { checksPath, choiceModes } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/en.ts';
import { _resetStoredValues } from '@/shared/lib/storage.ts';
import { renderRoute } from '@/shared/lib/test/router.tsx';

const HOUR = 3_600_000;
const NOW = new Date(2026, 11, 24, 12).getTime();
const words = vocabulary
  .filter(({ w }) => /^\p{Script=Han}+$/u.test(w))
  .slice(0, 6)
  .map(({ w }) => w);

const routes = [
  { path: '/vocabulary/checks', element: <ChecksPage /> },
  { path: '/vocabulary/checks/:pool', element: <CheckPage /> },
  {
    path: '/vocabulary/checks/:pool/practice/:direction',
    element: <CheckTranslationPage />,
  },
];

function known(since: number) {
  const of = (value: unknown) =>
    JSON.stringify(Object.fromEntries(words.map((w) => [w, value])));
  localStorage.setItem('hanzi:vocabulary', of('known'));
  localStorage.setItem('hanzi:vocabularyDates', of({ known: since }));
  _resetStoredValues();
}

// Words ready, checks to start and the time left.
const figures = () =>
  [...document.querySelectorAll('.checks-now dd')].map((el) => el.textContent);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it('shows new words after the daily look or a look by hand', () => {
  // Ready at 11:00: after today's look at 09:00.
  known(NOW - 169 * HOUR);
  renderRoute(routes, checksPath);
  expect(screen.getByText(t.checks.now)).toBeTruthy();
  expect(screen.getByText(/ is ready for Check 1 now/)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: t.checks.checkNow }));
  expect(figures()).toEqual(['6', '1', t.stats.none]);
});

it('tells how many words are ready and the time left until the next', () => {
  known(NOW - 200 * HOUR);
  localStorage.setItem(
    'hanzi:vocabularyDates',
    JSON.stringify(
      Object.fromEntries(
        words.map((w, i) => [w, { known: NOW - (i < 4 ? 200 : 140.5) * HOUR }]),
      ),
    ),
  );
  _resetStoredValues();
  renderRoute(routes, checksPath);
  expect(figures()).toEqual(['4', '0', '1 d 3 h']);
});

it('starts a check, asks its words and reports how it went', () => {
  known(NOW - 200 * HOUR);
  const { router } = renderRoute(routes, checksPath);
  fireEvent.click(screen.getByRole('button', { name: /^Start Check 1/ }));
  const [id, pool] = Object.entries(getProgress().checkPools!)[0]!;
  expect(router.state.location.pathname).toBe(`${checksPath}/${id}`);
  expect([...pool.words].sort()).toEqual([...words].sort());
  expect(screen.getAllByText(t.checks.notPassed)).toHaveLength(6);
  // Five exercises, and the writing marked as optional.
  expect(screen.getByText(t.checks.optional)).toBeTruthy();

  fireEvent.click(
    screen.getByRole('link', { name: t.classTranslation['zh-en'] }),
  );
  expect(router.state.location.pathname).toBe(
    `${checksPath}/${id}/practice/zh-en`,
  );
  expect(document.querySelectorAll('.quiz-option')).toHaveLength(4);
  cleanup();

  updateProgress((p) => ({
    ...p,
    checkPracticeStats: Object.fromEntries(
      choiceModes.map((mode) => [
        `${id}:${mode}:1`,
        { tries: [{ stars: 5, right: 6, total: 6, at: NOW + 1 }] },
      ]),
    ),
  }));
  renderRoute(routes, `${checksPath}/${id}`);
  expect(
    screen.getByText(t.checks.allPassed(t.wordStatus.check1)),
  ).toBeTruthy();
  cleanup();
  renderRoute(routes, checksPath);
  expect(screen.getByRole('heading', { name: t.checks.history })).toBeTruthy();
});

it('returns from a check that does not exist', () => {
  const { router } = renderRoute(
    routes,
    `${checksPath}/check1-20261224-nothing`,
  );
  expect(router.state.location.pathname).toBe(checksPath);
});
