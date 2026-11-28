import { expect, readStorage, t, test } from './fixtures.ts';

const card = (page: import('@playwright/test').Page, c: string) =>
  page.locator('.hsk-card').filter({ hasText: c }).first();

test.describe('all characters', () => {
  test('choose characters, then write them in the copybook', async ({
    page,
  }) => {
    await page.goto('/hsk/1?tab=chars');
    await expect(page.getByText(t.emptyTray)).toBeVisible();

    await page.getByPlaceholder(t.search).fill('好');
    await card(page, '好').click();
    await expect(card(page, '好')).toHaveAttribute('aria-pressed', 'true');
    await page.getByPlaceholder(t.search).fill('你');
    await card(page, '你').click();
    await expect(page.getByText(t.selected(2, 100))).toBeVisible();

    await page.getByRole('button', { name: t.remove('好') }).click();
    await expect(page.getByText(t.selected(1, 100))).toBeVisible();
    expect(await readStorage(page, 'hskSelection')).toEqual(['你']);

    await page.reload();
    await expect(
      page.getByRole('button', { name: t.remove('你') }),
    ).toBeVisible();

    await page.getByRole('button', { name: t.write }).click();
    await expect(page).toHaveURL(/\/write\/1\?set=%E4%BD%A0/);
    await expect(page.getByText(t.characterOf(1, 1))).toBeVisible();
    await page.getByRole('link', { name: t.tabAllChars }).click();
    await expect(page).toHaveURL(/\/hsk\/1\?tab=chars/);
  });

  test('search reports characters outside the level and empty results', async ({
    page,
  }) => {
    await page.goto('/hsk/1?tab=chars');
    const search = page.getByPlaceholder(t.search);
    await search.fill('zzzz');
    await expect(page.getByText(t.nothingFound)).toBeVisible();
    await search.fill('好龘');
    await expect(page.getByText(t.notInLevel('龘', '1'))).toBeVisible();
    await expect(page.getByRole('button', { name: t.addAll(1) })).toBeVisible();
    await page.getByRole('button', { name: t.addAll(1) }).click();
    await expect(page.getByText(t.selected(1, 100))).toBeVisible();
    await page.getByRole('button', { name: t.clear }).click();
    await expect(page.getByText(t.emptyTray)).toBeVisible();
  });

  test('free writing mode has no print button', async ({ page }) => {
    await page.goto('/hsk/1?tab=chars&mode=write');
    await expect(page.getByText(t.hintWritingChars(100))).toBeVisible();
    await expect(page.getByRole('button', { name: t.print })).toHaveCount(0);
  });

  test('prints the chosen characters as a PDF worksheet', async ({ page }) => {
    await page.goto('/hsk/1?tab=chars');
    await page.getByPlaceholder(t.search).fill('好');
    await card(page, '好').click();
    await page.getByRole('button', { name: t.print }).click();

    const dialog = page.getByRole('dialog', { name: t.printTitle });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: '米', exact: true }).click();
    await expect(
      dialog.getByRole('button', { name: '米', exact: true }),
    ).toHaveClass(/\bon\b/);

    const download = page.waitForEvent('download');
    await dialog.getByRole('button', { name: t.printGo }).click();
    const file = await download;
    expect(file.suggestedFilename()).toMatch(/\.pdf$/);
    await expect(dialog.getByRole('status')).toHaveText(/^Done: \d+ pages?$/);
    expect(await readStorage(page, 'printOptions')).toMatchObject({
      grid: 'mi',
    });

    await dialog.getByRole('button', { name: t.close }).click();
    await expect(dialog).toBeHidden();
  });
});
