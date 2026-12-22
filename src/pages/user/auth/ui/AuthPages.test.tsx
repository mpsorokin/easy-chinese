// @vitest-environment jsdom
import { fireEvent, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { LoginPage, RegisterPage } from '@/pages/user/auth/index.ts';
import { loginPath, registerPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/en.ts';
import { renderRoute } from '@/shared/lib/test/router.tsx';

const open = (path: string) =>
  renderRoute(
    [
      { path: loginPath, element: <LoginPage /> },
      { path: registerPath, element: <RegisterPage /> },
    ],
    path,
  );

it('links the login and register pages to each other', () => {
  open(loginPath);
  fireEvent.click(screen.getByRole('link', { name: t.auth.login.switchLink }));
  expect(
    screen.getByRole('heading', { name: t.auth.register.title }),
  ).toBeTruthy();
  expect(screen.getByLabelText(t.auth.name)).toBeTruthy();
  fireEvent.click(
    screen.getByRole('link', { name: t.auth.register.switchLink }),
  );
  expect(screen.queryByLabelText(t.auth.name)).toBeNull();
});

it('shows and hides the password', () => {
  open(loginPath);
  const password = screen.getByLabelText(t.auth.password);
  expect(password.getAttribute('type')).toBe('password');
  fireEvent.click(screen.getByRole('button', { name: t.auth.showPassword }));
  expect(password.getAttribute('type')).toBe('text');
  fireEvent.click(screen.getByRole('button', { name: t.auth.hidePassword }));
  expect(password.getAttribute('type')).toBe('password');
});

it('says that accounts are not available and stays on the page', () => {
  const { router } = open(registerPath);
  expect(screen.queryByText(t.auth.notConnected)).toBeNull();
  fireEvent.submit(screen.getByRole('form', { name: t.auth.register.title }));
  expect(screen.getByRole('status').textContent).toBe(t.auth.notConnected);
  expect(router.state.location.pathname).toBe(registerPath);
});
