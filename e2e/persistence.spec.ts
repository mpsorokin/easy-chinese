import { expect, readStorage, t, test } from './fixtures.ts';

test.describe('stored data', () => {
  test.describe('corrupted', () => {
    test.use({
      storage: {
        progress: '{not json',
        sessions: '[]',
        vocabulary: '{"你好": 42}',
        theme: '"purple"',
      },
    });

    test('broken values are ignored and every page still opens', async ({
      page,
    }) => {
      const errors: Error[] = [];
      page.on('pageerror', (e) => errors.push(e));
      for (const path of [
        '/',
        '/hsk/1',
        '/hsk/1?tab=journey',
        '/hsk/1/lessons/1',
        '/vocabulary',
        '/stats',
      ]) {
        await page.goto(path);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        await expect(page.getByText(t.errorTitle)).toHaveCount(0);
      }
      expect(errors).toEqual([]);
    });
  });

  test.describe('old prefix', () => {
    test('data saved under propis: is carried over', async ({ page }) => {
      await page.goto('/');
      await page.evaluate(() =>
        localStorage.setItem('propis:theme', JSON.stringify('dark')),
      );
      await page.evaluate(() => localStorage.removeItem('hanzi:theme'));
      await page.reload();
      expect(await readStorage(page, 'theme')).toBe('dark');
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    });
  });
});
