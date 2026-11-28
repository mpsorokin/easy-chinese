import { expect, readStorage, t, test, writeCopybookChar } from './fixtures.ts';

type Progress = { chars: Record<string, { best?: number }> };

test.describe('copybook', () => {
  test('writes a set character by character to the end', async ({ page }) => {
    await page.goto('/write/1?set=一二');
    await expect(page.getByText(t.characterOf(1, 2))).toBeVisible();

    await writeCopybookChar(page, '一');
    const summary = page.locator('.copybook-summary.show');
    await expect(summary).toContainText(t.summaryTitle(3));
    await summary.getByRole('button', { name: t.nextArrow }).click();

    await expect(page.getByText(t.characterOf(2, 2))).toBeVisible();
    await writeCopybookChar(page, '二');
    await summary.getByRole('button', { name: t.finishSet }).click();

    await expect(
      page.getByRole('heading', { name: t.setDoneTitle }),
    ).toBeVisible();
    const progress = await readStorage<Progress>(page, 'progress');
    expect(Object.keys(progress?.chars ?? {})).toEqual(
      expect.arrayContaining(['一', '二']),
    );

    await page.getByRole('button', { name: t.setWriteAgain }).click();
    await expect(page.getByText(t.characterOf(1, 2))).toBeVisible();
  });

  test('moves between characters and keeps the open one after a reload', async ({
    page,
  }) => {
    await page.goto('/write/1?set=一二三');
    await page.getByRole('button', { name: t.next, exact: true }).click();
    await expect(page.getByText(t.characterOf(2, 3))).toBeVisible();

    await page.reload();
    await expect(page.getByText(t.characterOf(2, 3))).toBeVisible();
    await page.getByRole('button', { name: t.prev, exact: true }).click();
    await expect(page.getByText(t.characterOf(1, 3))).toBeVisible();
  });

  test('show, hint and restart keep the step', async ({ page }) => {
    await page.goto('/write/1?set=人');
    const steps = page.getByRole('region', { name: t.copybook });
    await expect(steps.getByText(t.stepOf(1, 8))).toBeVisible();
    for (const name of [t.show, t.hint, t.restart])
      await page.getByRole('button', { name, exact: true }).click();
    await expect(steps.getByText(t.stepOf(1, 8))).toBeVisible();
    await expect(page.getByRole('alert')).toHaveCount(0);
  });
});
