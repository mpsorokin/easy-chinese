import { expect, t, test } from './fixtures.ts';

const PAGES = [
  '/',
  '/my-classes',
  '/my-classes/1',
  '/my-classes/journey',
  '/hsk',
  '/hsk/1',
  '/hsk/1?tab=lessons',
  '/hsk/1?tab=chars',
  '/hsk/1?tab=journey',
  '/hsk/1/topics/1',
  '/hsk/1/lessons/1',
  '/hsk/1/lessons/1/quiz/1/meaning',
  '/reading',
  '/reading/hsk-1',
  '/reading/hsk-0/my-new-friend/read',
  '/story-path',
  '/story-path?view=stories',
  '/story-path/lesson-11',
  '/story-path/lesson-11/vocabulary',
  '/reading/hsk-0/my-new-classmate/read?path=lesson-1/plot',
  '/grammar',
  '/grammar/unit-1',
  '/grammar/unit-1/reference',
  '/grammar/unit-1/words',
  '/grammar/unit-2',
  '/grammar/unit-3',
  '/grammar/unit-3/reference',
  '/vocabulary',
  '/vocabulary/checks',
  '/radicals',
  '/radicals/yan',
  '/stats',
  '/account',
];

test.describe('layout', () => {
  // The widths are set here, so once is enough.
  test.skip(({ isMobile }) => isMobile);

  for (const width of [320, 768, 1140])
    test(`no page scrolls sideways at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const path of PAGES) {
        await page.goto(path);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        const wider = await page.evaluate(() => {
          const { scrollWidth, clientWidth } = document.documentElement;
          return scrollWidth - clientWidth;
        });
        expect.soft(wider, path).toBeLessThanOrEqual(0);
      }
    });
});

test('a page that fails to load can be loaded again', async ({ page }) => {
  // What Home needs still comes; the code of the page opened next does not.
  const loaded = new Set<string>();
  page.on('response', (response) => loaded.add(response.url()));
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.route('**/assets/*.js', (route) =>
    loaded.has(route.request().url()) ? route.continue() : route.abort(),
  );
  await page.locator('main a[href="/vocabulary"]').click();
  // The app reloads once by itself, in case there is a new version, then says what is wrong.
  await expect(page.getByRole('alert')).toContainText(t.errorTitle);

  await page.unroute('**/assets/*.js');
  await page.getByRole('button', { name: t.reload }).click();
  await expect(page).toHaveURL(/\/vocabulary$/);
  await expect(
    page.getByRole('searchbox', { name: t.vocabularySearch }),
  ).toBeVisible();
});
