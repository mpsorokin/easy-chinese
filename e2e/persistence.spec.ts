import { expect, readStorage, t, test } from './fixtures.ts';

test.describe('stored data', () => {
  test('appearance follows the device until a theme is selected', async ({
    page,
  }) => {
    await page.goto('/account');
    const html = page.locator('html');
    const trigger = page.getByRole('button', { name: t.appearance.title });
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: t.appearance.title });
    const follow = dialog.getByRole('switch', { name: t.appearance.follow });
    await expect(follow).toBeChecked();
    await dialog.getByRole('button', { name: t.appearance.dark }).click();
    await expect(follow).not.toBeChecked();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await dialog.getByRole('button', { name: t.done }).click();
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await trigger.click();
    await follow.click();
    await expect(html).toHaveAttribute('data-theme', 'light');
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await follow.click();
    await page.emulateMedia({ colorScheme: 'light' });
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await dialog.getByRole('button', { name: t.appearance.light }).click();
    expect(await readStorage(page, 'theme')).toBe('light');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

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
      await page.getByRole('button', { name: t.backup.title }).click();
      const download = page.waitForEvent('download');
      await page.getByRole('button', { name: t.backup.export }).click();
      const file = await download;
      expect(file.suggestedFilename()).toMatch(
        /^easy-chinese-progress-\d{4}-\d{2}-\d{2}\.json$/,
      );
      const path = await file.path();

      await page.evaluate(() => localStorage.clear());
      await page.goto('/my-classes');
      await page.getByRole('button', { name: t.backup.title }).click();
      await page.locator('input[type="file"]').setInputFiles(path);
      await expect(page.getByRole('status')).toHaveText(t.backup.imported);
      expect(await readStorage(page, 'progress')).toEqual(progress);
      expect(await readStorage(page, 'vocabulary')).toEqual(vocabulary);
    });
  });
});
