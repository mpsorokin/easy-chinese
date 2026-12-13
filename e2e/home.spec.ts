import { latestClassLesson } from '@/entities/class-catalog/model/classCatalog.ts';
import { expect, readStorage, t, test } from './fixtures.ts';

test.describe('home', () => {
  test('links to every section', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      t.appTitle,
    );

    const sections = [
      [t.viewCourse, /\/hsk\/1$/, 'HSK 1'],
      [t.viewClasses, /\/my-classes$/, t.myClasses],
      [t.viewStories, /\/reading$/, t.reading],
      [t.vocabularyAll, /\/vocabulary$/, t.vocabulary],
      [t.stats.view, /\/stats$/, t.stats.title],
    ] as const;
    for (const [action, url, heading] of sections) {
      await page.getByRole('link', { name: action }).click();
      await expect(page).toHaveURL(url);
      await expect(page.getByRole('heading', { level: 1 })).toContainText(
        heading,
      );
      await page.goBack();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        t.appTitle,
      );
    }
  });

  test('opens the latest class', async ({ page }) => {
    const latest = latestClassLesson();
    expect(latest).toBeTruthy();
    await page.goto('/');
    await page.getByRole('link', { name: new RegExp(t.openLesson) }).click();
    await expect(page).toHaveURL(new RegExp(`/my-classes/${latest?.id}$`));
  });

  test('free writing asks for a level and opens its characters', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByRole('button', { name: t.freeWrite }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('link', { name: 'HSK 1' }).click();
    await expect(page).toHaveURL(/\/hsk\/1\?tab=chars&mode=write$/);
  });

  test('print PDF dialog closes without navigating', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: t.printPdf }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: t.close }).click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/$/);
  });

  test('dark theme is switched on and kept after a reload', async ({
    page,
  }) => {
    await page.goto('/');
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'light');
    const toggle = page.getByRole('switch', { name: t.darkTheme });
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    await expect(html).toHaveAttribute('data-theme', 'dark');
    expect(await readStorage(page, 'theme')).toBe('dark');

    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'dark');
  });
});
