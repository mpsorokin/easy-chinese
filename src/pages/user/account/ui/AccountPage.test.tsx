// @vitest-environment jsdom
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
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
import { STORAGE_LIMIT } from '@/pages/user/account/model/storageUsage.ts';
import { renderRoute } from '@/shared/lib/test/router.tsx';

const api = vi.hoisted(() => ({
  SESSION_KEY: 'session',
  calls: [] as string[], // what the server is asked, in order
}));
vi.mock('@/shared/api/index.ts', () => ({
  hasAccounts: true,
  SESSION_KEY: api.SESSION_KEY,
  loadSupabase: () =>
    Promise.resolve({
      auth: {
        getSession: () =>
          Promise.resolve({ data: { session: { user: { id: 'u1' } } } }),
        signOut: () => {
          api.calls.push('signOut');
          return Promise.resolve({});
        },
      },
      rpc: (name: string, args: { changes?: { doc: string }[] }) => ({
        abortSignal: () => {
          api.calls.push(name);
          return Promise.resolve(
            name === 'sync_progress'
              ? {
                  data: {
                    accepted: Object.fromEntries(
                      (args.changes ?? []).map(({ doc }) => [doc, 1]),
                    ),
                    docs: [],
                  },
                  error: null,
                  status: 200,
                }
              : { data: { daily: false, testAt: null }, error: null },
          );
        },
      }),
    }),
}));

afterEach(() => {
  api.calls.length = 0;
  cleanup();
  localStorage.clear();
  _resetProgressCache();
});

const open = () =>
  renderRoute([{ path: accountPath, element: <AccountPage /> }], accountPath);

const value = (section: string, label: string) =>
  within(screen.getByRole('region', { name: section })).getByText(label)
    .nextElementSibling?.textContent;

it('shows a guest, every section and the app version', () => {
  open();
  expect(screen.getByRole('heading', { name: t.account.title })).toBeTruthy();
  expect(screen.getByRole('heading', { name: t.account.guest })).toBeTruthy();
  for (const name of [t.account.learning, t.account.medals])
    expect(screen.getByRole('region', { name })).toBeTruthy();
  expect(screen.queryByRole('region', { name: t.account.details })).toBeNull();
  expect(
    screen
      .getByRole('link', { name: new RegExp(t.account.allStats) })
      .getAttribute('href'),
  ).toBe(statsPath);
  expect(screen.getByText(t.appVersion(APP_VERSION))).toBeTruthy();
});

it('shows the signed-in account and logs out', async () => {
  const user = {
    id: 'u1',
    email: 'mei@example.com',
    created_at: '2026-12-22T09:00:00Z',
  };
  localStorage.setItem(api.SESSION_KEY, JSON.stringify({ user }));
  open();
  expect(screen.getByRole('heading', { name: 'mei' })).toBeTruthy();
  expect(value(t.account.details, t.account.email)).toBe(user.email);
  expect(value(t.account.details, t.account.memberSince)).toBe('December 2026');
  fireEvent.click(screen.getByRole('button', { name: t.account.logOut }));
  expect(
    await screen.findByRole('heading', { name: t.account.guest }),
  ).toBeTruthy();
});

it('sends the last progress and stops the reminders before it logs out', async () => {
  const unsubscribe = vi.fn(() => Promise.resolve(true));
  const subscription = { endpoint: 'https://push.example/1', unsubscribe };
  Object.defineProperty(navigator, 'serviceWorker', {
    configurable: true,
    value: {
      getRegistration: () =>
        Promise.resolve({
          pushManager: { getSubscription: () => Promise.resolve(subscription) },
        }),
    },
  });
  const user = { id: 'u1', email: 'mei@example.com' };
  localStorage.setItem(api.SESSION_KEY, JSON.stringify({ user }));
  _seedProgress({ classPractice: { '3:zh-en:1': 4 } });
  open();
  fireEvent.click(screen.getByRole('button', { name: t.account.logOut }));
  expect(
    await screen.findByRole('heading', { name: t.account.guest }),
  ).toBeTruthy();
  Reflect.deleteProperty(navigator, 'serviceWorker');
  expect(unsubscribe).toHaveBeenCalledOnce();
  expect(api.calls).toHaveLength(3);
  expect(api.calls.slice(0, 2).sort()).toEqual([
    'disable_reminders',
    'sync_progress',
  ]);
  expect(api.calls[2]).toBe('signOut');
});

it('has the practice reminders at the bottom, above the version', () => {
  open();
  const reminders = screen.getByRole('region', { name: t.reminders.title });
  expect(
    within(reminders).getByRole('button', { name: t.reminders.test }),
  ).toBeTruthy();
  expect(within(reminders).getByText(t.reminders.schedule)).toBeTruthy();
  expect(reminders.nextElementSibling?.textContent).toBe(
    t.appVersion(APP_VERSION),
  );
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

it('shows how full the browser storage is', () => {
  localStorage.setItem('x', 'a'.repeat(STORAGE_LIMIT / 4 - 1));
  open();
  const storage = within(screen.getByRole('region', { name: t.storage.title }));
  expect(storage.getByText('25%')).toBeTruthy();
  expect(storage.getByText('1.3 MB of 5 MB used')).toBeTruthy();
});
