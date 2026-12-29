import { selectionWritePath, vocabularyPath } from '@/shared/config/paths.ts';
import { expect, t, test } from './fixtures.ts';

// The other tests block the service worker so every run starts clean; this one needs it.
test.use({ serviceWorkers: 'allow' });

test('after the first visit the app works without a network', async ({
  page,
  context,
}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: t.appTitle })).toBeVisible();
  // Installed with everything precached, then in control of this page (clientsClaim).
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);

  await context.setOffline(true);

  // A full load of a page never opened online: its chunk and the stroke data of 你
  // (its pack in public/hanzi/) come from the precache.
  await page.goto(selectionWritePath('1', ['你']));
  await expect(page.getByText(t.strokeCount(7))).toBeVisible();
  await expect(page.getByText(t.errorTitle)).toHaveCount(0);

  // A deep link to another page loads too (navigation fallback to index.html).
  await page.goto(vocabularyPath);
  await expect(page.getByRole('heading', { name: t.vocabulary })).toBeVisible();

  // A step of Story Path: its exercises and the text of its story were never opened online.
  await page.goto('/story-path/lesson-11/vocabulary');
  await expect(page.locator('.quiz-option').first()).toBeVisible();
  await page.goto(
    '/reading/hsk-0/my-new-classmate/read?path=lesson-1/plot&lines',
  );
  await expect(page.locator('.story-sentence-marked').first()).toBeVisible();
});

test('the manifest has no id of its own, so apps on one github.io stay apart', async ({
  page,
}) => {
  await page.goto('/');
  const href = await page.locator('link[rel=manifest]').getAttribute('href');
  const response = await page.request.get(new URL(href ?? '', page.url()).href);
  const manifest = (await response.json()) as {
    id?: string;
    start_url: string;
  };
  expect(manifest.id).toBeUndefined();
  expect(manifest.start_url).toBe('/');
});
