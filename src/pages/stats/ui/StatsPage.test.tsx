// @vitest-environment jsdom
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, expect, it, vi } from 'vitest';
import {
  _seedProgress,
  dayKey,
  emptyProgress,
  getProgress,
  logActivity,
  recordPractice,
  type Progress,
} from '@/entities/practice/index.ts';
import StatsPage from '@/pages/stats/ui/StatsPage.tsx';
import { t } from '@/shared/i18n/en.ts';
import { formatDate } from '@/shared/lib/index.ts';
import { stubDialog } from '@/shared/lib/test/dom.ts';

const build = vi.hoisted(() => vi.fn());
vi.mock('@/pages/stats/lib/activityPdf.ts', () => ({
  buildActivityPdf: build,
  activityFileName: () => 'activity',
}));
vi.mock('@/shared/lib/downloadFile.ts', () => ({ downloadFile: vi.fn() }));

const NOW = new Date(2026, 11, 23, 15).getTime();
const at = (day: number) => new Date(2026, 11, day, 12).getTime();

beforeEach(() => {
  stubDialog();
  vi.useFakeTimers({ toFake: ['Date'], now: NOW });
  build.mockReset().mockResolvedValue({ bytes: new Uint8Array(), pages: 1 });
});

const round = (p: Progress, day: number, stars: number) =>
  logActivity(
    recordPractice(
      p,
      'class',
      '3:zh-en:1',
      stars,
      { right: stars * 2, total: 10, seconds: 60 },
      at(day),
    ),
    at(day),
    { answers: 10 },
  );

const page = () =>
  render(
    <MemoryRouter>
      <StatsPage />
    </MemoryRouter>,
  );
const press = (name: string | RegExp) =>
  fireEvent.click(screen.getByRole('button', { name }));
const day = (n: number, activities: number) =>
  t.stats.dayLabel(formatDate(at(n)), activities);
const rows = () => document.querySelectorAll('.stats-activity');

it('shows empty statistics for a new learner', () => {
  page();
  expect(screen.getByRole('heading', { name: t.stats.title })).toBeTruthy();
  expect(screen.getByText(t.stats.empty)).toBeTruthy();
  expect(screen.getByText(t.stats.reviewEmpty)).toBeTruthy();
  expect(screen.getByText(t.stats.mistakesEmpty)).toBeTruthy();
  expect(screen.queryByRole('button', { name: t.stats.print })).toBeNull();
});

it('lists the activities of the period chosen in the calendar', () => {
  _seedProgress(round(round(round(emptyProgress(), 2, 3), 20, 5), 22, 4));
  page();
  expect(rows()).toHaveLength(3);
  press(day(20, 1));
  expect(rows()).toHaveLength(1);
  expect(screen.getByRole('heading', { name: '20 Dec 2026' })).toBeTruthy();
  expect(screen.getByRole('img', { name: t.stats.starsLabel(5) })).toBeTruthy();

  press(t.stats.periods.week);
  press(day(22, 1));
  expect(rows()).toHaveLength(1);
  press(t.stats.periods.range);
  press(day(20, 1));
  expect(screen.getByText(t.stats.rangeEnd)).toBeTruthy();
  press(day(22, 1));
  expect(rows()).toHaveLength(2);

  press(t.stats.periods.month);
  press(t.stats.previousMonth);
  expect(screen.getByText(t.stats.empty)).toBeTruthy();
});

it('deletes an activity and its result only once confirmed', () => {
  _seedProgress(round(round(emptyProgress(), 20, 3), 22, 5));
  page();
  const [latest] = screen.getAllByRole('button', { name: /^Delete Chinese/ });
  fireEvent.click(latest!);
  let dialog = screen.getByRole('dialog', { name: t.stats.deleteTitle(1) });
  fireEvent.click(within(dialog).getByRole('button', { name: t.cancel }));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(rows()).toHaveLength(2);

  fireEvent.click(latest!);
  dialog = screen.getByRole('dialog');
  fireEvent.click(within(dialog).getByRole('button', { name: t.stats.delete }));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(rows()).toHaveLength(1);
  expect(screen.getByText(t.stats.deleted(1))).toBeTruthy();
  expect(getProgress().classPractice).toEqual({ '3:zh-en:1': 3 });
  expect(screen.getByRole('button', { name: day(22, 0) })).toBeTruthy();
});

it('deletes everything in the period and nothing outside it', () => {
  _seedProgress(round(round(emptyProgress(), 2, 3), 22, 5));
  page();
  press(t.stats.periods.week);
  press(t.stats.deleteAll);
  fireEvent.click(
    within(screen.getByRole('dialog')).getByRole('button', {
      name: t.stats.delete,
    }),
  );
  expect(screen.getByText(t.stats.empty)).toBeTruthy();
  expect(Object.keys(getProgress().history!)).toEqual([dayKey(at(2))]);
});

it('prints the period', async () => {
  _seedProgress(round(round(emptyProgress(), 2, 3), 22, 5));
  page();
  press(day(22, 1));
  press(t.stats.print);
  const dialog = screen.getByRole('dialog', { name: t.stats.printTitle });
  expect(dialog.textContent).toContain('22 Dec 2026');
  fireEvent.click(within(dialog).getByRole('button', { name: t.results.yes }));
  expect(await screen.findByText(new RegExp(t.results.done))).toBeTruthy();
  expect(build.mock.calls[0]![0]).toMatchObject({
    from: '2026-12-22',
    to: '2026-12-22',
    activities: [{ key: '3:zh-en:1', stars: 5 }],
  });
});

it('links to the review and to the mistakes', () => {
  _seedProgress({
    srs: { 人: { box: 0, due: NOW - 1000 } },
    mistakes: { 'story:my-day:今天': { at: 1 } },
  });
  page();
  expect(screen.getByText(t.stats.reviewCount(1))).toBeTruthy();
  expect(
    screen
      .getByRole('link', { name: t.stats.reviewStart })
      .getAttribute('href'),
  ).toBe('/hsk/1/journey/review');
  expect(
    screen
      .getByRole('link', { name: `${t.stats.mistakeAreas.story}1` })
      .getAttribute('href'),
  ).toBe('/reading');
});
