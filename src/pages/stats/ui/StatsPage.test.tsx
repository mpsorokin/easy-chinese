// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { dayKey } from '@/entities/practice/model/daily.ts';
import { _resetProgressCache } from '@/entities/practice/model/progressStore.ts';
import StatsPage from '@/pages/stats/ui/StatsPage.tsx';
import { t } from '@/shared/i18n/en.ts';

const page = () =>
  render(
    <MemoryRouter>
      <StatsPage />
    </MemoryRouter>,
  );

beforeEach(() => {
  localStorage.clear();
  _resetProgressCache();
});
afterEach(cleanup);

it('shows empty statistics for a new learner', () => {
  page();
  expect(screen.getByRole('heading', { name: t.stats.title })).toBeTruthy();
  expect(screen.getByText(t.stats.historyNote)).toBeTruthy();
  expect(screen.getByText(t.stats.reviewEmpty)).toBeTruthy();
  expect(screen.getAllByText(t.stats.recentEmpty)).toHaveLength(2);
  for (const title of [
    t.stats.trend,
    t.stats.memory,
    t.stats.accuracy,
    t.stats.lessons,
  ])
    expect(screen.getByRole('heading', { name: title })).toBeTruthy();
  expect(screen.getByText(t.stats.trendEmpty)).toBeTruthy();
  expect(screen.getByText(t.stats.memoryEmpty)).toBeTruthy();
  expect(screen.getByText(t.stats.accuracyEmpty)).toBeTruthy();
  expect(screen.getByText(t.stats.mistakesEmpty)).toBeTruthy();
});

it('uses the selected activity period in both the calendar and the summary', () => {
  const sixWeeksAgo = new Date();
  sixWeeksAgo.setDate(sixWeeksAgo.getDate() - 42);
  localStorage.setItem(
    'hanzi:progress',
    JSON.stringify({
      version: 2,
      chars: {},
      lessons: {},
      history: {
        [dayKey(sixWeeksAgo.getTime())]: { xp: 12, chars: 0, answers: 1 },
      },
    }),
  );
  page();
  expect(screen.getByText(t.stats.activeDaysValue(1, 12))).toBeTruthy();
  expect(
    screen.getByRole('img', { name: t.stats.activityLabel(1, 12) }),
  ).toBeTruthy();

  fireEvent.change(
    screen.getByRole('combobox', { name: t.stats.activityPeriod }),
    {
      target: { value: '4' },
    },
  );

  expect(screen.getByText(t.stats.activeDaysValue(0, 4))).toBeTruthy();
  expect(
    screen.getByRole('img', { name: t.stats.activityLabel(0, 4) }),
  ).toBeTruthy();
});

it('shows written characters, word statuses and the review link', () => {
  const now = Date.now();
  localStorage.setItem(
    'hanzi:progress',
    JSON.stringify({
      version: 2,
      chars: { 人: { best: 3, attempts: 2, mistakes: 0, lastAt: now } },
      lessons: {},
      srs: { 人: { box: 0, due: now - 1000 } },
      history: { '2026-11-25': { xp: 3, chars: 1, answers: 0 } },
    }),
  );
  localStorage.setItem('hanzi:vocabulary', JSON.stringify({ 人: 'known' }));
  page();
  expect(screen.getByLabelText(t.stats.charLabel('人', 3, 2))).toBeTruthy();
  expect(screen.getByText(t.stats.reviewCount(1))).toBeTruthy();
  expect(
    screen
      .getByRole('link', { name: t.stats.reviewStart })
      .getAttribute('href'),
  ).toBe('/hsk/1/journey/review');
  expect(screen.queryByText(t.stats.historyNote)).toBeNull();
  expect(
    screen.getByRole('img', { name: t.stats.memoryLabel(1, 0) }),
  ).toBeTruthy();
});
