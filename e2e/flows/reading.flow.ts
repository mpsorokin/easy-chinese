import { chapter, expect, look, t, test } from './flow.ts';

test('03-read-a-story', async ({ page }) => {
  await page.goto('/reading');
  await chapter(page, 'Read a story', 'Pinyin, word cards and the player');
  await page.getByRole('link', { name: /^HSK-0(?!\+)/ }).click();
  await look(page);
  await page.locator('a[href$="/reading/hsk-0/my-new-friend"]').click();
  await look(page);
  await page.getByRole('link', { name: new RegExp(t.readingReadText) }).click();
  await look(page);
  for (const name of [t.readingPinyin, t.readingEnglish]) {
    await page.getByRole('button', { name, exact: true }).click();
    await look(page);
  }

  const word = page.locator('.story-word').first();
  await word.click();
  const dialog = page.getByRole('dialog');
  await look(page);
  await dialog.getByRole('button', { name: t.readingListenWord }).click();
  await look(page, 1300);
  await dialog.getByRole('combobox').selectOption('known');
  await look(page);
  await dialog.getByRole('button', { name: t.close }).click();
  await expect(word).toHaveAttribute('data-word-status', 'known');

  const player = page.getByRole('region', { name: t.readingPlayer });
  await player
    .getByRole('button', { name: t.readingPlay, exact: true })
    .click();
  await expect(
    player.getByRole('slider', { name: t.readingSelectSentence }),
  ).toHaveValue('4', { timeout: 15_000 });
  await player.getByRole('button', { name: t.readingPause }).click();
});
