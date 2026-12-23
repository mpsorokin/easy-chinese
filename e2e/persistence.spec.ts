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

  test.describe('backup', () => {
    const progress = {
      version: 2,
      chars: { 人: { best: 3, attempts: 2, mistakes: 1, lastAt: 1 } },
      lessons: {},
      daily: { day: '2026-06-15', streak: 3 },
      srs: { 你好: { box: 1, due: 1 } },
    };
    const vocabulary = { 你好: 'known' };
    test.use({ storage: { progress, vocabulary } });

    test('a file from My Classes brings all progress to an empty device', async ({
      page,
    }) => {
      await page.goto('/my-classes');
      const download = page.waitForEvent('download');
      await page.getByRole('button', { name: t.backup.export }).click();
      const file = await download;
      expect(file.suggestedFilename()).toMatch(
        /^easy-chinese-progress-\d{4}-\d{2}-\d{2}\.json$/,
      );
      const path = await file.path();

      await page.evaluate(() => localStorage.clear());
      await page.goto('/my-classes');
      await page.locator('input[type="file"]').setInputFiles(path);
      await expect(page.getByRole('status')).toHaveText(t.backup.imported);
      expect(await readStorage(page, 'progress')).toEqual(progress);
      expect(await readStorage(page, 'vocabulary')).toEqual(vocabulary);
    });
  });
});
