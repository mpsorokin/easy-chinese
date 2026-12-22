// @vitest-environment jsdom
import { cleanup, screen, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { dayKey } from '@/entities/practice/model/daily.ts';
import {
  _resetProgressCache,
  _seedProgress,
} from '@/entities/practice/model/progressStore.ts';
import AccountPage from '@/pages/user/account/index.ts';
import {
  accountPath,
  APP_VERSION,
  journeyReviewPath,
  statsPath,
} from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/en.ts';
import { renderRoute } from '@/shared/lib/test/router.tsx';

afterEach(() => {
  cleanup();
  localStorage.clear();
  _resetProgressCache();
});

const open = () =>
  renderRoute([{ path: accountPath, element: <AccountPage /> }], accountPath);

const value = (section: string, label: string) =>
  within(screen.getByRole('region', { name: section })).getByText(label)
    .nextElementSibling?.textContent;

it('shows the sample profile, every section and the app version', () => {
  open();
  expect(screen.getByRole('heading', { name: t.account.title })).toBeTruthy();
  expect(screen.getByText(t.account.sample)).toBeTruthy();
  for (const name of [t.account.learning, t.account.medals, t.account.details])
    expect(screen.getByRole('region', { name })).toBeTruthy();
  expect(
    screen
      .getByRole('link', { name: new RegExp(t.account.allStats) })
      .getAttribute('href'),
  ).toBe(statsPath);
  expect(screen.getByText(t.appVersion(APP_VERSION))).toBeTruthy();
});

it('starts from zero for a new learner', () => {
  open();
  expect(value(t.account.learning, t.account.words)).toBe('0');
  expect(value(t.account.learning, t.account.accuracy)).toBe('–');
  expect(value(t.account.medals, t.medals.gold)).toBe('0');
});

it('offers a review only while something is due', () => {
  open();
  expect(screen.getByText(t.account.reviewDone)).toBeTruthy();
  expect(
    screen.queryByRole('link', { name: t.account.reviewStart }),
  ).toBeNull();
  cleanup();

  _seedProgress({
    srs: { 你: { box: 0, due: 1 }, 好: { box: 0, due: Date.now() + 9e8 } },
  });
  open();
  expect(screen.getByText(t.account.reviewDue(1))).toBeTruthy();
  expect(
    screen
      .getByRole('link', { name: t.account.reviewStart })
      .getAttribute('href'),
  ).toBe(journeyReviewPath('1'));
});

it("counts the learner's own practice", () => {
  const day = dayKey(Date.now());
  _seedProgress({
    chars: { 你: { best: 3, attempts: 1, mistakes: 0, lastAt: 1 } },
    history: { [day]: { chars: 1, answers: 5 } },
    classPracticeStats: {
      'class/zh-en': { tries: [{ right: 9, total: 10, stars: 4, at: 1 }] },
    },
  });
  open();
  expect(value(t.account.learning, t.account.characters)).toBe('1');
  expect(value(t.account.learning, t.account.activeDays)).toBe('1');
  expect(value(t.account.learning, t.account.accuracy)).toBe('90%');
});
