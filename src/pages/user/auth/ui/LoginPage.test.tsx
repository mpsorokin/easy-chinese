// @vitest-environment jsdom
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import LoginPage from '@/pages/user/auth/index.ts';
import { accountPath, loginPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/en.ts';
import { renderRoute } from '@/shared/lib/test/router.tsx';

const api = vi.hoisted(() => ({
  hasAccounts: true,
  SESSION_KEY: 'test-session',
  signInWithPassword: vi.fn(),
}));
vi.mock('@/shared/api/index.ts', () => ({
  get hasAccounts() {
    return api.hasAccounts;
  },
  SESSION_KEY: api.SESSION_KEY,
  loadSupabase: () =>
    Promise.resolve({ auth: { signInWithPassword: api.signInWithPassword } }),
}));

afterEach(() => {
  api.hasAccounts = true;
  vi.clearAllMocks();
});

function openAndSubmit() {
  const { router } = renderRoute(
    [
      { path: loginPath, element: <LoginPage /> },
      { path: accountPath, element: <p>account page</p> },
    ],
    loginPath,
  );
  fireEvent.change(screen.getByLabelText(t.auth.email), {
    target: { value: 'a@example.com' },
  });
  fireEvent.change(screen.getByLabelText(t.auth.password), {
    target: { value: ' secret ' },
  });
  fireEvent.submit(screen.getByRole('form', { name: t.auth.title }));
  return router;
}

it('signs in and opens the account page', async () => {
  api.signInWithPassword.mockImplementation(() => {
    localStorage.setItem(
      api.SESSION_KEY,
      JSON.stringify({ user: { id: 'u1', email: 'a@example.com' } }),
    );
    return Promise.resolve({ error: null });
  });
  const router = openAndSubmit();
  expect(screen.getByText(t.auth.submitting)).toBeTruthy();
  await waitFor(() => expect(router.state.location.pathname).toBe(accountPath));
  expect(api.signInWithPassword).toHaveBeenCalledWith({
    email: 'a@example.com',
    password: ' secret ',
  });
});

it('says that the email or password is wrong and stays on the page', async () => {
  api.signInWithPassword.mockResolvedValue({
    error: { code: 'invalid_credentials', status: 400 },
  });
  const router = openAndSubmit();
  await waitFor(() =>
    expect(screen.getByRole('status').textContent).toBe(
      t.auth.errors.credentials,
    ),
  );
  expect(router.state.location.pathname).toBe(loginPath);
  expect(screen.getByRole('button', { name: t.auth.submit })).toBeTruthy();
});

it('says that accounts are not available in a build without them', () => {
  api.hasAccounts = false;
  openAndSubmit();
  expect(screen.getByRole('status').textContent).toBe(t.auth.notConnected);
  expect(api.signInWithPassword).not.toHaveBeenCalled();
});

it('shows and hides the password', () => {
  renderRoute([{ path: loginPath, element: <LoginPage /> }], loginPath);
  const password = screen.getByLabelText(t.auth.password);
  expect(password.getAttribute('type')).toBe('password');
  fireEvent.click(screen.getByRole('button', { name: t.auth.showPassword }));
  expect(password.getAttribute('type')).toBe('text');
  fireEvent.click(screen.getByRole('button', { name: t.auth.hidePassword }));
  expect(password.getAttribute('type')).toBe('password');
});
