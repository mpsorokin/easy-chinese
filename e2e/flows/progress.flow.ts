import { chapter, expect, look, t, test } from './flow.ts';

const DAY_MS = 24 * 60 * 60 * 1000;
const day = (ago: number) =>
  new Date(Date.now() - ago * DAY_MS).toLocaleDateString('en-CA');
const written = (best: number) => ({
  best,
  attempts: 2,
  mistakes: 1,
  lastAt: 1,
});

test.use({
  storage: {
    progress: {
      version: 2,
      chars: { 一: written(3), 人: written(2), 你: written(3) },
      lessons: {},
      daily: { day: day(0), streak: 5 },
      history: Object.fromEntries(
        [0, 1, 2, 3, 4].map((ago) => [day(ago), { chars: 2, answers: 12 }]),
      ),
      srs: { 好: { box: 1, due: 1 }, 你: { box: 1, due: 1 } },
    },
    vocabulary: { 你好: 'known', 我: 'known', 是: 'learning' },
  },
});

test('06-see-the-progress', async ({ page }) => {
  await page.goto('/');
  await chapter(
    page,
    'See the progress',
    'Statistics, a printed month and the dark theme',
  );
  await page.getByRole('main').getByRole('link', { name: t.homeStats }).click();
  await look(page, 1500);
  await page.getByRole('button', { name: t.stats.print }).click();
  const dialog = page.getByRole('dialog', { name: t.stats.printTitle });
  await look(page);
  const download = page.waitForEvent('download');
  await dialog.getByRole('button', { name: t.printGo }).click();
  await download;
  await look(page, 1500);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await page.getByRole('switch', { name: t.darkTheme }).click();
  await look(page, 1200);
  await page.goto('/account');
  await look(page, 1800);
});
