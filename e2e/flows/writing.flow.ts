import { chapter, expect, look, t, test, writeCopybookChar } from './flow.ts';

test('02-write-characters', async ({ page }) => {
  await page.goto('/hsk/1?tab=chars');
  await chapter(
    page,
    'Write characters',
    'Choose them, then follow the copybook stroke by stroke',
  );
  for (const char of ['人', '大']) {
    await page.getByPlaceholder(t.search).fill(char);
    await look(page, 500);
    await page.locator('.hsk-card').filter({ hasText: char }).first().click();
    await look(page, 500);
  }
  await page.getByRole('button', { name: t.write }).click();
  await look(page);
  await page.getByRole('button', { name: t.show, exact: true }).click();
  await look(page, 2500);
  await page.getByRole('button', { name: t.restart, exact: true }).click();

  // The pointer would stop at every point of a stroke.
  await page.screencast.hideActions();
  await writeCopybookChar(page, '人', 3);
  const summary = page.locator('.copybook-summary.show');
  await expect(summary).toContainText(t.summaryTitle(3));
  await look(page, 1500);
  await summary.getByRole('button', { name: t.nextArrow }).click();
  await expect(page.getByText(t.characterOf(2, 2))).toBeVisible();
});
