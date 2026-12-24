import { defineConfig, devices } from '@playwright/test';
import base from './playwright.config.ts';

const [appServer] = [base.webServer ?? []].flat();

// Videos of the main user flows (`npm run e2e:video`), in flow-videos/<project>/. They run on
// the same build as the tests, at a pace a person can follow.
export default defineConfig({
  ...base,
  testDir: './e2e/flows',
  testMatch: '*.flow.ts',
  outputDir: './test-results/flows',
  // Recording is heavy: with more pages at once the videos drop frames.
  workers: 6,
  retries: 0,
  timeout: 60_000,
  projects: [
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 800 },
      },
    },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: appServer,
});
