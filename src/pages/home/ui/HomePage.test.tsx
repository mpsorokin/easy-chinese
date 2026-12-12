// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { latestClassLesson } from '@/entities/class-catalog/model/classCatalog.ts';
import { dayKey } from '@/entities/practice/model/daily.ts';
import {
  _resetProgressCache,
  _seedProgress,
} from '@/entities/practice/model/progressStore.ts';
import HomePage from '@/pages/home/ui/HomePage.tsx';
import {
  classPath,
  levelCharsPath,
  radicalsPath,
} from '@/shared/config/paths.ts';
import { t } from '@/shared/i18n/en.ts';
import { stubDialog } from '@/shared/lib/testDom.ts';
import { ThemeContext } from '@/shared/lib/useTheme.ts';

const page = () =>
  render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  );

const picker = () => document.querySelector('dialog.home-level-picker')!;

beforeEach(() => {
  localStorage.clear();
  _resetProgressCache();
  stubDialog();
});
afterEach(cleanup);

it('offers the latest class, the course and the levels still to come', () => {
  const lesson = latestClassLesson()!;
  page();
  expect(screen.getByRole('heading', { name: t.appTitle })).toBeTruthy();
  expect(
    screen
      .getByRole('link', { name: new RegExp(lesson.title) })
      .getAttribute('href'),
  ).toBe(classPath(lesson.id));
  expect(
    screen.getByRole('link', { name: new RegExp(t.viewCourse) }),
  ).toBeTruthy();
  expect(
    screen.getByRole('link', { name: new RegExp(t.viewClasses) }),
  ).toBeTruthy();
  expect(
    screen.getByRole('link', { name: new RegExp(t.viewStories) }),
  ).toBeTruthy();
  expect(
    screen
      .getByRole('link', { name: new RegExp(t.viewRadicals) })
      .getAttribute('href'),
  ).toBe(radicalsPath);
  expect(screen.getByText(t.otherLevels)).toBeTruthy();
  expect(screen.getAllByText(t.levelTitle('2')).length).toBeGreaterThan(0);
  expect(screen.getByText(t.stats.homeMeta(0, 0, 0))).toBeTruthy();
});

it('counts a streak and written characters in the statistics link', () => {
  _seedProgress({
    chars: { 人: { best: 3, attempts: 1, mistakes: 0, lastAt: 1 } },
    daily: { day: dayKey(Date.now()), xp: 30, streak: 2 },
  });
  localStorage.setItem('hanzi:vocabulary', JSON.stringify({ 人: 'known' }));
  page();
  expect(screen.getByText(t.stats.homeMeta(2, 1, 1))).toBeTruthy();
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

it('opens the level picker for writing with a fresh selection', () => {
  localStorage.setItem('hanzi:hskWritingSelection:1', JSON.stringify(['人']));
  page();
  fireEvent.click(screen.getByRole('button', { name: t.freeWrite }));
  expect(picker().hasAttribute('open')).toBe(true);
  expect(
    screen.getByRole('heading', { name: t.chooseHskLevel(t.freeWrite) }),
  ).toBeTruthy();
  expect(
    screen.getByRole<HTMLButtonElement>('button', {
      name: new RegExp(t.levelTitle('2')),
    }).disabled,
  ).toBe(true);

  const write = screen.getByRole('link', { name: t.levelTitle('1') });
  expect(write.getAttribute('href')).toBe(levelCharsPath('1', 'write'));
  fireEvent.click(write);
  expect(localStorage.getItem('hanzi:hskWritingSelection:1')).toBe('[]');
  expect(picker().hasAttribute('open')).toBe(false);
});

it('opens the level picker for printing and keeps the print selection', () => {
  localStorage.setItem('hanzi:hskSelection', JSON.stringify(['人']));
  page();
  fireEvent.click(screen.getByRole('button', { name: t.printPdf }));
  expect(
    screen.getByRole('heading', { name: t.chooseHskLevel(t.printPdf) }),
  ).toBeTruthy();
  const print = screen.getByRole('link', { name: t.levelTitle('1') });
  expect(print.getAttribute('href')).toBe(levelCharsPath('1'));
  fireEvent.click(print);
  expect(localStorage.getItem('hanzi:hskSelection')).toBe('["人"]');
  expect(picker().hasAttribute('open')).toBe(false);
});
