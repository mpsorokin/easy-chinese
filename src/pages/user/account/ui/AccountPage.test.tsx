// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import AccountPage from '@/pages/user/account/index.ts';
import { accountPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/en.ts';
import { renderRoute } from '@/shared/lib/test/router.tsx';

it('shows the profile and marks it as sample data', () => {
  renderRoute([{ path: accountPath, element: <AccountPage /> }], accountPath);
  expect(screen.getByRole('heading', { name: t.account.title })).toBeTruthy();
  expect(screen.getByText(t.account.sample)).toBeTruthy();
  for (const name of [t.account.learning, t.account.details])
    expect(screen.getByRole('region', { name })).toBeTruthy();
});
