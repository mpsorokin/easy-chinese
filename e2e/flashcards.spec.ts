import { expect, t, test } from './fixtures.ts';

for (const path of [
  '/my-classes/1/cards/1',
  '/reading/hsk-1/a-new-friend-in-shanghai/cards/1',
  '/reading/hsk-0/my-day/cards',
  '/radicals/yan/cards',
])
  test(`a word of a sentence opens its card: ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.getByRole('button', { name: t.flashcards.flipButton }).click();
    const word = page.locator('.flashcard-example-button').first();
    const text = await word.innerText();
    await word.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('heading')).toHaveText(text);
    await dialog.getByRole('button', { name: t.readingListenWord }).click();
    await dialog.getByRole('button', { name: t.close }).click();
    await expect(dialog).toBeHidden();
    // With no pinyin, a sentence of one line leaves no empty space in its row.
    await page
      .getByRole('button', { name: t.flashcards.examplesEnglish })
      .click();
    for (const row of await page.locator('.flashcard-examples li').all()) {
      const [outer, inner] = await Promise.all([
        row.boundingBox(),
        row.locator('.flashcard-example-text').boundingBox(),
      ]);
      expect(outer!.height - inner!.height).toBeLessThan(24);
    }
  });

for (const width of [320, 412])
  for (const path of [
    '/my-classes/1/cards/1',
    '/my-classes/8/cards/1',
    '/reading/hsk-1/a-new-friend-in-shanghai/cards/2',
    '/reading/hsk-0-plus/the-train-ticket-surprise/cards/1',
    '/reading/hsk-1/my-daily-life/cards/1',
    '/radicals/bei/cards',
  ])
    test(`sentences and their play buttons fit ${width}px: ${path}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const counter = page.locator('.flashcards-progress > span').last();
      const total = Number((await counter.innerText()).split('/')[1]);
      expect(total).toBeGreaterThan(1);
      for (let i = 1; i <= total; i++) {
        await expect(counter).toHaveText(t.stepOfTotal(i, total));
        await page
          .getByRole('button', { name: t.flashcards.flipButton })
          .click();
        for (const name of [
          t.flashcards.examplesPinyin,
          t.flashcards.examplesEnglish,
        ])
          await page.getByRole('button', { name, exact: true }).click();
        // Text that sticks out of its box, and buttons outside their row.
        const outside = await page
          .locator('.flashcard-examples li')
          .evaluateAll((rows) =>
            rows.flatMap((row) => {
              const text = row.querySelector('.flashcard-example-zh')!;
              const audio = row.querySelector<HTMLElement>('.radical-audio')!;
              const list = row.closest<HTMLElement>('.flashcard-examples')!;
              return text.scrollWidth > text.clientWidth + 1 ||
                audio.offsetLeft + audio.offsetWidth >
                  list.offsetLeft + list.offsetWidth
                ? [text.textContent]
                : [];
            }),
          );
        expect(outside).toEqual([]);
        if (i < total)
          await page.getByRole('button', { name: t.nextArrow }).click();
      }
    });
