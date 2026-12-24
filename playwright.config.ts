import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;
const ACCOUNTS_PORT = 4175; // 4174 is taken by scripts/screenshots.ts
const ACCOUNTS_DIST = 'node_modules/.cache/e2e-accounts';
const CI = Boolean(process.env.CI);

// The login and the sync need a build with accounts, which has its own server.
const ACCOUNTS_SPEC = 'accounts.spec.ts';

// End-to-end tests run against the production build (`vite preview`), so lazy page chunks,
// the stroke data in dist/hanzi and the PDF chunk are the ones users get.
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 2 : 0,
  reporter: CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: `http://localhost:${PORT}`,
    serviceWorkers: 'block',
    colorScheme: 'light',
    locale: 'en-US',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'desktop',
      testIgnore: ACCOUNTS_SPEC,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'mobile',
      testIgnore: ACCOUNTS_SPEC,
      use: { ...devices['Pixel 7'] },
    },
    {
      name: 'accounts',
      testMatch: ACCOUNTS_SPEC,
      use: {
        ...devices['Desktop Chrome'],
        baseURL: `http://localhost:${ACCOUNTS_PORT}`,
      },
    },
  ],
  // Playwright starts them one after the other, so the builds do not race for public/hanzi.
  webServer: [
    {
      command: `npm run build && npm run preview -- --port ${PORT} --strictPort`,
      url: `http://localhost:${PORT}`,
      reuseExistingServer: !CI,
      timeout: 180_000,
      // Built without accounts, whatever .env.local says: otherwise every page asks for a login.
      env: { VITE_SUPABASE_URL: '', VITE_SUPABASE_PUBLISHABLE_KEY: '' },
    },
    {
      command: `npm run build -- --outDir ${ACCOUNTS_DIST} && npm run preview -- --outDir ${ACCOUNTS_DIST} --port ${ACCOUNTS_PORT} --strictPort --bypass-lock`,
      url: `http://localhost:${ACCOUNTS_PORT}`,
      reuseExistingServer: !CI,
      timeout: 180_000,
      // --bypass-lock: Vite allows one preview per project, but this one serves its own folder.
      // A server that does not exist: e2e/accounts.spec.ts answers in its place.
      env: {
        VITE_SUPABASE_URL: 'https://accounts.test',
        VITE_SUPABASE_PUBLISHABLE_KEY: 'e2e',
        VITE_VAPID_PUBLIC_KEY: '',
      },
    },
  ],
});
