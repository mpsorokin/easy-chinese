import { expect, t, test } from './fixtures.ts';

const NOW = new Date('2026-06-15T12:00:00');
const char = (best: number) => ({ best, attempts: 2, mistakes: 1, lastAt: 1 });

test.describe('stats', () => {
  test('an empty start', async ({ page }) => {
    await page.clock.setFixedTime(NOW);
    await page.goto('/stats');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      t.stats.title,
    );
    await expect(page.getByText(t.stats.reviewEmpty)).toBeVisible();
    await expect(page.getByText(t.stats.empty)).toBeVisible();
  });

  test.describe('with progress', () => {
    test.use({
      storage: {
        progress: {
          version: 2,
          chars: { 一: char(3), 人: char(1) },
          lessons: {},
          daily: { day: '2026-06-15', streak: 3 },
          history: {
            '2026-06-13': { chars: 1, answers: 5 },
            '2026-06-14': { chars: 1, answers: 5 },
            '2026-06-15': { chars: 0, answers: 4 },
          },
          srs: { 好: { box: 1, due: 1 }, 你: { box: 1, due: 1 } },
        },
        vocabulary: { 你好: 'known' },
      },
    });

    test('shows the streak, the days practised and the review', async ({
      page,
    }) => {
      await page.clock.setFixedTime(NOW);
      await page.goto('/stats');
      const main = page.locator('main');
      await expect(main).toContainText(t.stats.streakValue(3));
      await expect(page.getByText(t.stats.dayOnly)).toHaveCount(3);
      await expect(page.getByText(t.stats.reviewCount(2))).toBeVisible();

      await page.getByRole('link', { name: t.stats.reviewStart }).click();
      await expect(page).toHaveURL(/\/hsk\/1\/journey\/review$/);
    });

    test('deletes a day after asking, for good', async ({ page }) => {
      await page.clock.setFixedTime(NOW);
      await page.goto('/stats');
      await page
        .getByRole('button', { name: t.stats.dayLabel('15 Jun 2026', 1) })
        .click();
      await page
        .getByRole('button', { name: t.stats.edit, exact: true })
        .click();
      await page
        .getByRole('button', { name: t.stats.deleteOne(t.stats.dayOnly) })
        .click();
      const dialog = page.getByRole('dialog', { name: t.stats.deleteTitle(1) });
      await dialog.getByRole('button', { name: t.stats.delete }).click();
      await expect(dialog).toHaveCount(0);
      await expect(page.getByText(t.stats.empty)).toBeVisible();
      await page.reload();
      await expect(page.getByText(t.stats.dayOnly)).toHaveCount(2);
      await expect(page.locator('main')).toContainText(t.stats.streakValue(2));
    });

    test('prints the month', async ({ page }) => {
      await page.clock.setFixedTime(NOW);
      await page.goto('/stats');
      await page.getByRole('button', { name: t.stats.print }).click();
      const download = page.waitForEvent('download');
      await page
        .getByRole('dialog', { name: t.stats.printTitle })
        .getByRole('button', { name: t.printGo })
        .click();
      expect((await download).suggestedFilename()).toBe(
        'easy-chinese-activity-2026-06-01-to-2026-06-30.pdf',
      );
      const teacherCopy = page.waitForEvent('download');
      await page.getByRole('button', { name: t.printLaoshi }).click();
      expect((await teacherCopy).suggestedFilename()).toBe(
        'easy-chinese-activity-2026-06-01-to-2026-06-30-laoshi.pdf',
      );
    });

    test('the home header shows the streak', async ({ page }) => {
      await page.clock.setFixedTime(NOW);
      await page.goto('/');
      await expect(page.getByText(t.journey.streakDays(3))).toBeVisible();
    });
  });
});
