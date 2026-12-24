// The login, the sync and the logout, in a build with accounts (playwright.config.ts). The
// server is played here: no request leaves the browser.
import type { Page } from '@playwright/test';
import { expect, readStorage, t, test } from './fixtures.ts';

const EMAIL = 'learner@example.com';
const PASSWORD = 'right-password';
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': '*',
  'access-control-allow-methods': '*',
};
const base64 = (value: unknown) =>
  Buffer.from(JSON.stringify(value)).toString('base64url');

type Change = { doc: string; data: unknown };

// Answers for the accounts server; returns the documents it was sent.
async function serveAccounts(page: Page) {
  const received: Change[] = [];
  await page.route('https://accounts.test/**', async (route) => {
    const request = route.request();
    const { pathname } = new URL(request.url());
    const reply = (status: number, json: unknown) =>
      route.fulfill({ status, headers: CORS, json });
    if (request.method() === 'OPTIONS')
      return route.fulfill({ status: 204, headers: CORS });
    if (pathname === '/auth/v1/token') {
      const { email, password } = request.postDataJSON() as {
        email: string;
        password: string;
      };
      if (password !== PASSWORD)
        return reply(400, {
          code: 400,
          error_code: 'invalid_credentials',
          msg: 'Invalid login credentials',
        });
      const exp = Math.floor(Date.now() / 1000) + 3600;
      const user = {
        id: '00000000-0000-4000-8000-000000000001',
        aud: 'authenticated',
        email,
        created_at: '2026-01-15T00:00:00Z',
        app_metadata: {},
        user_metadata: {},
      };
      return reply(200, {
        access_token: `${base64({ alg: 'HS256', typ: 'JWT' })}.${base64({ sub: user.id, exp })}.e2e`,
        token_type: 'bearer',
        expires_in: 3600,
        expires_at: exp,
        refresh_token: 'e2e',
        user,
      });
    }
    if (pathname === '/rest/v1/rpc/sync_progress') {
      const { changes } = request.postDataJSON() as { changes: Change[] };
      received.push(...changes);
      return reply(200, {
        accepted: Object.fromEntries(changes.map(({ doc }) => [doc, 1])),
        docs: [],
      });
    }
    return reply(200, {});
  });
  return received;
}

async function logIn(page: Page, password = PASSWORD) {
  await page.getByLabel(t.auth.email).fill(EMAIL);
  await page.getByLabel(t.auth.password, { exact: true }).fill(password);
  await page.getByRole('button', { name: t.auth.login.submit }).click();
}

test('a page asks for the login, then opens', async ({ page }) => {
  await serveAccounts(page);
  await page.goto('/hsk/1?tab=lessons');
  await expect(page).toHaveURL(/\/login$/);
  await expect(
    page.getByRole('heading', { name: t.auth.login.title }),
  ).toBeVisible();

  await logIn(page, 'wrong-password');
  await expect(page.getByRole('status')).toHaveText(t.auth.errors.credentials);
  await expect(page).toHaveURL(/\/login$/);

  await logIn(page);
  await expect(page).toHaveURL(/\/hsk\/1\?tab=lessons$/);
  await page.reload();
  await expect(page).toHaveURL(/\/hsk\/1\?tab=lessons$/);
});

test('without a connection the login says so', async ({ page }) => {
  await page.route('https://accounts.test/**', (route) => route.abort());
  await page.goto('/login');
  await logIn(page);
  await expect(page.getByRole('status')).toHaveText(t.auth.errors.offline);
});

test.describe('with progress', () => {
  const vocabulary = { 你好: 'known' };
  test.use({ storage: { vocabulary } });

  test('it is sent to the account and stays after the logout', async ({
    page,
  }) => {
    const received = await serveAccounts(page);
    await page.goto('/account');
    await logIn(page);
    await expect(page).toHaveURL(/\/account$/);
    await expect(page.getByText(EMAIL)).toBeVisible();

    await page.getByRole('button', { name: t.sync.now }).click();
    await expect(page.getByText(t.sync.results.ok)).toBeVisible();
    expect(JSON.stringify(received)).toContain('你好');

    await page.getByRole('button', { name: t.account.logOut }).click();
    await expect(page).toHaveURL(/\/login$/);
    expect(await readStorage(page, 'vocabulary')).toMatchObject(vocabulary);
    await page.goto('/account');
    await expect(page).toHaveURL(/\/login$/);
  });
});
