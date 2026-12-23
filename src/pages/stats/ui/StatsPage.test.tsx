// @vitest-environment jsdom
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router';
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
import { _forgetStatsViews } from '@/pages/stats/model/useStatsView.ts';
import StatsPage from '@/pages/stats/ui/StatsPage.tsx';
import { t } from '@/shared/i18n/en.ts';
import { formatDate, formatDay } from '@/shared/lib/index.ts';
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
  _forgetStatsViews();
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
  expect(screen.queryByRole('button', { name: /^Delete/ })).toBeNull();
  press(t.stats.edit);
  fireEvent.click(screen.getByText(formatDay(at(22))));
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
  press(t.stats.edit);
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
  fireEvent.click(within(dialog).getByRole('button', { name: t.printGo }));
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

it('says when the next review is, and how many a round takes', () => {
  const noon = (n: number) => at(n);
  _seedProgress({
    srs: {
      人: { box: 1, due: noon(24) },
      大: { box: 1, due: noon(24) + 1 },
      小: { box: 2, due: noon(26) },
    },
  });
  const { unmount } = page();
  expect(
    screen.getByText(t.stats.reviewNext(2, t.stats.tomorrow)),
  ).toBeTruthy();
  unmount();

  _seedProgress({
    srs: Object.fromEntries(
      [...'你好我是人大小中国学生老师'].map((c) => [c, { box: 0, due: 1 }]),
    ),
  });
  page();
  expect(screen.getByText(t.stats.reviewCount(13))).toBeTruthy();
  expect(screen.getByText(t.stats.reviewRound(12))).toBeTruthy();
});

it('reminds of a streak only while today is not practised', () => {
  _seedProgress(round(round(emptyProgress(), 21, 3), 22, 5));
  const { unmount } = page();
  expect(screen.getByText(t.stats.keepStreak(2))).toBeTruthy();
  unmount();
  _seedProgress(round(getProgress(), 23, 5));
  page();
  expect(screen.queryByText(t.stats.keepStreak(3))).toBeNull();
});

it('opens today and keeps the other days to a line of totals', () => {
  _seedProgress(round(round(round(emptyProgress(), 22, 3), 22, 5), 23, 4));
  page();
  const [today, yesterday] = document.querySelectorAll('details');
  expect(today!.open).toBe(true);
  expect(yesterday!.open).toBe(false);
  expect(yesterday!.textContent).toContain(t.stats.daySummary(2, 120, 80));
  press(day(22, 2));
  expect(document.querySelector('details')!.open).toBe(true);
});

it('is as it was left after going back, and starts afresh on a new visit', () => {
  let p = emptyProgress();
  for (let n = 1; n <= 9; n++) p = round(p, n, 4);
  _seedProgress(p);
  const Lesson = () => {
    const navigate = useNavigate();
    return (
      <>
        <button onClick={() => void navigate(-1)}>Back</button>
        <button onClick={() => void navigate('/stats')}>Stats</button>
      </>
    );
  };
  render(
    <MemoryRouter initialEntries={['/stats']}>
      <Routes>
        <Route path="/stats" element={<StatsPage />} />
        <Route path="*" element={<Lesson />} />
      </Routes>
    </MemoryRouter>,
  );
  const groups = () => [...document.querySelectorAll('details')];
  const opened = () => groups().filter(({ open }) => open);
  press(t.stats.periods.range);
  press(day(1, 1));
  press(day(9, 1));
  expect(groups()).toHaveLength(7);
  press(t.stats.showMore(2));
  const last = groups().at(-1)!;
  last.open = true;
  fireEvent(last, new Event('toggle'));

  fireEvent.click(within(last).getByRole('link'));
  press('Back');
  expect(groups()).toHaveLength(9);
  expect(opened()).toEqual([groups().at(-1)]);

  fireEvent.click(within(opened()[0]!).getByRole('link'));
  press('Stats');
  expect(groups()).toHaveLength(7);
  expect(opened()).toEqual([]);
});

it('shows the skills of the period and practises the weakest', () => {
  let p = emptyProgress();
  p = recordPractice(
    p,
    'class',
    '3:zh-en:1',
    5,
    { right: 20, total: 20 },
    at(2),
  );
  p = recordPractice(
    p,
    'class',
    '3:listen-en:2',
    3,
    { right: 12, total: 20 },
    at(3),
  );
  _seedProgress(p);
  page();
  const card = within(screen.getByRole('region', { name: t.stats.skills }));
  expect(card.getByText('60%')).toBeTruthy();
  expect(card.getByText(t.stats.weakest)).toBeTruthy();
  expect(
    card
      .getByRole('link', { name: t.stats.practiseSkill.listening })
      .getAttribute('href'),
  ).toBe('/my-classes/3/practice/listen-en/2');

  press(day(2, 1));
  expect(screen.queryByText(t.stats.weakest)).toBeNull();
  press(t.stats.periods.month);
  press(t.stats.previousMonth);
  expect(screen.queryByRole('region', { name: t.stats.skills })).toBeNull();
});
