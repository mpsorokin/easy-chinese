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
    // The first start of a build with the `hanzi:` prefix: only `propis:` data, no marker.
    test('data saved under propis: is carried over', async ({ page }) => {
      await page.goto('/');
      await page.evaluate(() => {
        localStorage.setItem('propis:theme', JSON.stringify('dark'));
        localStorage.removeItem('hanzi:theme');
        localStorage.removeItem('hanzi:migrated:propis');
      });
      await page.reload();
      expect(await readStorage(page, 'theme')).toBe('dark');
      expect(await readStorage(page, 'migrated:propis')).toBe(true);
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    });

    // Once carried over, `propis:` keys are not scanned or copied again on later starts.
    test('the propis: copy runs only once', async ({ page }) => {
      await page.goto('/');
      await page.evaluate(() => {
        localStorage.setItem('propis:theme', JSON.stringify('dark'));
        localStorage.removeItem('hanzi:theme');
      });
      await page.reload();
      expect(await readStorage(page, 'theme')).toBeNull();
    });
  });
});
