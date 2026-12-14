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
    await expect(page.getByText(t.stats.recentEmpty).first()).toBeVisible();
  });

  test.describe('with progress', () => {
    test.use({
      storage: {
        progress: {
          version: 2,
          chars: { 一: char(3), 人: char(1) },
          lessons: {},
          daily: { day: '2026-06-15', xp: 12, streak: 3 },
          history: {
            '2026-06-13': { xp: 30, chars: 1, answers: 5 },
            '2026-06-14': { xp: 30, chars: 1, answers: 5 },
            '2026-06-15': { xp: 12, chars: 0, answers: 4 },
          },
          srs: { 好: { box: 1, due: 1 }, 你: { box: 1, due: 1 } },
        },
        vocabulary: { 你好: 'known' },
      },
    });

    test('shows streak, today, characters and the review', async ({ page }) => {
      await page.clock.setFixedTime(NOW);
      await page.goto('/stats');
      const main = page.locator('main');
      await expect(main).toContainText(t.stats.streakValue(3));
      await expect(main).toContainText(t.stats.todayValue(12, 30));
      await expect(
        page.getByRole('img', { name: t.stats.activityLabel(3, 12) }),
      ).toBeVisible();
      await expect(page.getByText(t.stats.weakEmpty)).toHaveCount(0);
      await expect(
        page.getByRole('heading', { name: t.stats.recent }),
      ).toBeVisible();
      await expect(page.getByText(t.stats.reviewCount(2))).toBeVisible();

      await page.getByRole('link', { name: t.stats.reviewStart }).click();
      await expect(page).toHaveURL(/\/hsk\/1\/journey\/review$/);
    });

    test('the home header shows the streak', async ({ page }) => {
      await page.clock.setFixedTime(NOW);
      await page.goto('/');
      await expect(page.getByText(t.journey.streakDays(3))).toBeVisible();
    });
  });
});
