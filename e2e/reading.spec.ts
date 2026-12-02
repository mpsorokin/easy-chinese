import { expect, readStorage, t, test } from './fixtures.ts';

test.describe('reading', () => {
  test('opens a story from the list', async ({ page }) => {
    await page.goto('/reading');
    await page.locator('a[href$="/reading/my-new-friend"]').click();
    await expect(page).toHaveURL(/\/reading\/my-new-friend$/);
    await expect(page.locator('.story-word').first()).toBeVisible();
  });

  test('pinyin and English can be switched on and off', async ({ page }) => {
    await page.goto('/reading/my-new-friend');
    for (const name of [t.readingPinyin, t.readingEnglish]) {
      const toggle = page.getByRole('button', { name, exact: true });
      const before = await toggle.getAttribute('aria-pressed');
      await toggle.click();
      await expect(toggle).not.toHaveAttribute('aria-pressed', before ?? '');
    }
  });

  test('a word opens its card, takes a status and keeps it', async ({
    page,
  }) => {
    await page.goto('/reading/my-new-friend');
    const word = page.locator('.story-word').first();
    const text = (await word.textContent())?.trim() ?? '';
    await word.click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('heading', { level: 2 })).toContainText(text);
    await dialog
      .getByRole('combobox', { name: t.wordStatusLabel(text) })
      .selectOption('known');
    await dialog.getByRole('button', { name: t.readingListenWord }).click();
    await dialog.getByRole('button', { name: t.wordWritingStart }).click();
    await expect(
      dialog.getByRole('button', { name: t.readingBackToWord }),
    ).toBeVisible();
    await expect(dialog.locator('.writer-host')).toBeVisible();
    await dialog.getByRole('button', { name: t.readingBackToWord }).click();
    await expect(
      dialog.getByRole('button', { name: t.readingListenWord }),
    ).toBeVisible();
    await dialog.getByRole('button', { name: t.close }).click();
    await expect(dialog).toBeHidden();

    await expect(word).toHaveAttribute('data-word-status', 'known');
    expect(await readStorage(page, 'vocabulary')).toMatchObject({
      [text]: 'known',
    });
  });

  test('the player steps through the sentences', async ({ page }) => {
    await page.goto('/reading/my-new-friend');
    const player = page.getByRole('region', { name: t.readingPlayer });
    const slider = player.getByRole('slider', {
      name: t.readingSelectSentence,
    });
    await expect(slider).toHaveValue('1');
    await player.getByRole('button', { name: t.readingNext }).click();
    await expect(slider).toHaveValue('2');
    await player.getByRole('button', { name: t.readingPrevious }).click();
    await expect(slider).toHaveValue('1');

    await player.getByRole('button', { name: t.readingPlay }).click();
    // The fake speech engine reads each sentence in 50 ms, so playback moves on.
    await expect(slider).not.toHaveValue('1');
    await expect(page.getByText(t.readingNoSpeech)).toHaveCount(0);
  });
});
