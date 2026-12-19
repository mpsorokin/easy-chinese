// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { expect, it, vi } from 'vitest';
import { latestClassLesson } from '@/entities/class-catalog/model/classCatalog.ts';
import { DAILY_GOAL, dayKey } from '@/entities/practice/model/daily.ts';
import { _seedProgress } from '@/entities/practice/model/progressStore.ts';
import HomePage from '@/pages/home/ui/HomePage.tsx';
import {
  hskPath,
  classesPath,
  readingPath,
  vocabularyPath,
  radicalsPath,
  statsPath,
  classJourneyPath,
} from '@/shared/config/paths.ts';
import { t } from '@/shared/i18n/en.ts';
import { ThemeContext } from '@/shared/lib/useTheme.ts';

const page = () =>
  render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  );

it('links to My Classes, HSK and practice without a level picker', () => {
  const lesson = latestClassLesson()!;
  page();
  expect(screen.getByRole('heading', { name: t.appTitle })).toBeTruthy();
  for (const [label, href] of [
    [t.myClasses, classesPath],
    [t.hsk, hskPath],
    [t.reading, readingPath],
    [t.homeVocabulary, vocabularyPath],
    [t.radicals, radicalsPath],
    [t.homeStats, statsPath],
    [t.journey.viewJourney, classJourneyPath],
  ] as const) {
    expect(
      screen
        .getByRole('link', { name: new RegExp(label) })
        .getAttribute('href'),
    ).toBe(href);
  }
  // The journey card names the current lesson; My Classes stays a catalog.
  expect(screen.queryByText(lesson.title, { exact: false })).toBeNull();
  expect(screen.queryByText(t.freeWrite)).toBeNull();
  expect(screen.queryByText(t.printPdf)).toBeNull();
  expect(screen.queryByText(t.otherLevels)).toBeNull();
});

it('shows daily practice in the header', () => {
  _seedProgress({ daily: { day: dayKey(Date.now()), xp: 20, streak: 2 } });
  page();
  expect(screen.getByText(t.journey.streakDays(2))).toBeTruthy();
  expect(screen.getByText(t.stats.todayValue(20, DAILY_GOAL))).toBeTruthy();
});

it('offers a five-minute test at the bottom of Home', () => {
  page();
  const test = screen.getByRole('button', { name: 'notify in 5m' });
  expect(test.closest('section')?.nextElementSibling?.className).toBe(
    'home-version',
  );
  expect(screen.getByText(t.reminders.schedule)).toBeTruthy();
});

it('asks the theme provider for the other theme', () => {
  const setPreference = vi.fn();
  render(
    <ThemeContext.Provider value={{ resolved: 'light', setPreference }}>
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    </ThemeContext.Provider>,
  );
  const theme = screen.getByRole('switch', { name: t.darkTheme });
  expect(theme.getAttribute('aria-checked')).toBe('false');
  fireEvent.click(theme);
  expect(setPreference).toHaveBeenCalledWith('dark');
});
