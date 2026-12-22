// @vitest-environment jsdom
import { act, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import RequireAccount from '@/app/RequireAccount.tsx';
import { signOut } from '@/features/account/index.ts';
import { loginPath } from '@/shared/config/index.ts';
import { renderRoute } from '@/shared/lib/test/router.tsx';

const api = vi.hoisted(() => ({ hasAccounts: true, SESSION_KEY: 'session' }));
vi.mock('@/shared/api/index.ts', () => ({
  get hasAccounts() {
    return api.hasAccounts;
  },
  SESSION_KEY: api.SESSION_KEY,
  loadSupabase: () => Promise.reject(new Error('offline')),
}));

afterEach(() => {
  api.hasAccounts = true;
});

const open = () =>
  renderRoute(
    [
      { path: loginPath, element: <p>login</p> },
      {
        element: <RequireAccount />,
        children: [{ path: '*', element: <p>lesson</p> }],
      },
    ],
    '/hsk/1?tab=lessons',
  ).router;

it('sends a guest to the login page and remembers where to return', () => {
  const router = open();
  expect(screen.queryByText('lesson')).toBeNull();
  expect(router.state.location.pathname).toBe(loginPath);
  expect(router.state.location.state).toEqual({ from: '/hsk/1?tab=lessons' });
});

it('opens for an account, and closes when it logs out', async () => {
  localStorage.setItem(
    api.SESSION_KEY,
    JSON.stringify({ user: { id: 'u1', email: 'a@example.com' } }),
  );
  const router = open();
  expect(screen.getByText('lesson')).toBeTruthy();
  await act(() => signOut());
  expect(screen.queryByText('lesson')).toBeNull();
  expect(router.state.location.pathname).toBe(loginPath);
});

it('stays open in a build without accounts', () => {
  api.hasAccounts = false;
  open();
  expect(screen.getByText('lesson')).toBeTruthy();
});
