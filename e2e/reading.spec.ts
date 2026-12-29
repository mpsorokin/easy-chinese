import { expect, readStorage, t, test } from './fixtures.ts';

test.describe('reading', () => {
  test('shows illustrated levels and story progress in both themes', async ({
    page,
  }) => {
    await page.goto('/reading');
    await expect(
      page.getByRole('heading', { name: t.readingChooseLevel }),
    ).toBeVisible();
    const theme = page.getByRole('switch', { name: t.darkTheme });
    await theme.click();
    await expect(theme).toHaveAttribute('aria-checked', 'true');
    await page.getByRole('link', { name: /^HSK-1/ }).click();
    await expect(theme).toHaveAttribute('aria-checked', 'true');
    const stories = page.locator('.reading-card');
    await expect(stories.first()).toContainText(/0\/\d+ exercises/);
    const covers = await page.evaluate(() =>
      Promise.all(
        Array.from(
          document.querySelectorAll<HTMLImageElement>('.reading-card img'),
          async (image) => {
            // Covers below the screen are lazy: without this, decode() waits for a scroll.
            image.loading = 'eager';
            await image.decode();
            return image.currentSrc;
          },
        ),
      ),
    );
    expect(new Set(covers).size).toBe(await stories.count());
    await theme.click();
    await expect(theme).toHaveAttribute('aria-checked', 'false');
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
  });

  test('opens a story from HSK-0 and the HSK-1 folder', async ({ page }) => {
    await page.goto('/reading');
    await page.getByRole('link', { name: /^HSK-0(?!\+)/ }).click();
    await expect(page).toHaveURL(/\/reading\/hsk-0$/);
    await page.locator('a[href$="/reading/hsk-0/my-new-friend"]').click();
    await expect(page).toHaveURL(/\/reading\/hsk-0\/my-new-friend$/);
    await page
      .getByRole('link', { name: new RegExp(t.readingReadText) })
      .click();
    await expect(page).toHaveURL(/\/reading\/hsk-0\/my-new-friend\/read$/);
    await expect(page.locator('.story-word').first()).toBeVisible();
    await page.getByRole('link', { name: 'My New Friend' }).click();
    await expect(page).toHaveURL(/\/reading\/hsk-0\/my-new-friend$/);
    await page.getByRole('link', { name: t.readingHskZero }).click();
    await expect(page).toHaveURL(/\/reading\/hsk-0$/);
    await page
      .getByRole('main')
      .getByRole('link', { name: t.reading, exact: true })
      .click();
    await expect(page).toHaveURL(/\/reading$/);
    await page.getByRole('link', { name: /^HSK-1/ }).click();
    await expect(page).toHaveURL(/\/reading\/hsk-1$/);
    await page.reload();
    await expect(page.getByRole('heading', { name: /^HSK-1/ })).toBeVisible();
    // The reload keeps the folder: only HSK-1 stories are listed. No fixed count, so a new
    // story does not break the test.
    const cards = page.locator('a.reading-card');
    await expect(cards.first()).toBeVisible();
    for (const href of await cards.evaluateAll((links) =>
      links.map((a) => a.getAttribute('href') ?? ''),
    ))
      expect(href).toMatch(/\/reading\/hsk-1\/[a-z0-9-]+$/);
    await page
      .locator('a[href$="/reading/hsk-1/a-new-friend-in-shanghai"]')
      .click();
    await expect(
      page.getByRole('heading', { level: 1, name: '上海的新朋友' }),
    ).toBeVisible();
  });

  test('a story round keeps a skipped word in the story Mistakes', async ({
    page,
  }) => {
    await page.goto('/reading/hsk-0/my-new-friend');
    await page
      .getByRole('link', {
        name: t.classTranslationPart(t.classTranslation['zh-en'], 'I'),
        exact: true,
      })
      .click();
    await expect(page).toHaveURL(/\/my-new-friend\/practice\/zh-en\/1$/);
    const prompt =
      (await page.locator('.quiz-prompt-text').textContent())?.trim() ?? '';
    await page.getByRole('button', { name: t.classAddToMistakes }).click();
    await expect(page.getByText(t.classAddedToMistakes)).toBeVisible();

    await page.goto('/reading/hsk-0/my-new-friend');
    const mistakes = page.getByRole('link', {
      name: `${t.classMistakes}: ${t.mistakes.pending(1)}`,
    });
    await mistakes.click();
    await expect(page).toHaveURL(/\/my-new-friend\/practice\/mistakes$/);
    await expect(page.locator('.mistakes-list')).toContainText(prompt);

    await page.goto('/my-classes/1');
    await expect(
      page.getByRole('link', {
        name: `${t.classMistakes}: ${t.classNoMistakes}`,
      }),
    ).toBeVisible();
  });

  test('pinyin and English can be switched on and off', async ({ page }) => {
    await page.goto('/reading/hsk-0/my-new-friend/read');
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
    await page.goto('/reading/hsk-0/my-new-friend/read');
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
    await page.goto('/reading/hsk-0/my-new-friend/read');
    const player = page.getByRole('region', { name: t.readingPlayer });
    const slider = player.getByRole('slider', {
      name: t.readingSelectSentence,
    });
    await expect(slider).toHaveValue('1');
    await player.getByRole('button', { name: t.readingNext }).click();
    await expect(slider).toHaveValue('2');
    await player.getByRole('button', { name: t.readingPrevious }).click();
    await expect(slider).toHaveValue('1');

    await player
      .getByRole('button', { name: t.readingPlay, exact: true })
      .click();
    // The fake speech engine reads each sentence in 50 ms, so playback moves on.
    await expect(slider).not.toHaveValue('1');
    await expect(page.getByText(t.readingNoSpeech)).toHaveCount(0);
  });

  test('changes sentence speed by preset, ruler and keyboard without switching the audio source', async ({
    page,
  }) => {
    await page.goto('/reading/hsk-0/my-new-friend/read');
    const player = page.getByRole('region', { name: t.readingPlayer });
    const speed = player.getByRole('button', { name: t.readingSpeed });
    const repeat = player.getByRole('button', { name: t.readingRepeat });
    await expect(player.getByText(t.readingPlayer)).toBeVisible();
    await repeat.click();
    await expect(repeat).toHaveAttribute('aria-pressed', 'true');
    await expect(player.getByText(t.readingPlayer)).toBeVisible();
    await speed.click();
    const sheet = page.getByRole('dialog', { name: t.readingSpeed });
    await sheet.getByRole('button', { name: '0.7×' }).click();
    const ruler = sheet.getByRole('slider', { name: t.readingSpeed });
    await expect(ruler).toHaveAttribute('aria-valuetext', '0.7×');
    await ruler.press('ArrowRight');
    await expect(ruler).toHaveAttribute('aria-valuetext', '0.75×');
    const box = (await ruler.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + 20);
    await page.mouse.down();
    await page.mouse.move(box.x + (box.width * 5) / 14, box.y + 20, {
      steps: 4,
    });
    await expect(ruler).toHaveAttribute('aria-valuetext', '0.85×');
    expect(await readStorage(page, 'readingSpeed')).toBe(0.75);
    await page.mouse.up();
    await sheet.getByRole('button', { name: t.done }).click();
    await expect(speed).toBeFocused();
    await expect(speed).toHaveText('0.85×');
    await page.reload();
    await expect(speed).toHaveText('0.85×');
  });

  test('Play Pro plays the recording with its own player', async ({ page }) => {
    await page.goto('/reading/hsk-0/what-time-shall-we-meet/read');
    const playPro = page.getByRole('button', { name: t.recordingPlay });
    await playPro.click();
    const player = page.getByRole('region', { name: t.recordingPlayer });
    await expect(player.getByText(t.recordingPlayer)).toBeVisible();
    const slider = player.getByRole('slider', { name: t.recordingSeek });
    const position = async () => Number(await slider.inputValue());
    await expect(slider).toBeEnabled();
    await expect.poll(position).toBeGreaterThan(0.5);

    await player.getByRole('button', { name: t.readingPause }).click();
    await slider.fill('20');
    await player.getByRole('button', { name: t.recordingForward(5) }).click();
    await expect(slider).toHaveValue('25');
    await player.getByRole('button', { name: t.recordingBack(5) }).click();
    await expect(slider).toHaveValue('20');
    await player.getByRole('button', { name: t.readingSpeed }).click();
    const sheet = page.getByRole('dialog', { name: t.readingSpeed });
    await sheet.getByRole('button', { name: '1.5×' }).click();
    await sheet.getByRole('button', { name: t.done }).click();
    expect(await readStorage(page, 'recordingSpeed')).toBe(1.5);
    await expect(slider).toHaveValue('20');
    await player
      .getByRole('button', { name: t.readingPlay, exact: true })
      .click();
    await expect.poll(position).toBeGreaterThan(20.5);

    // The page follows the voice: the sentence being read is marked and on the screen.
    const marked = page.locator('.story-sentence[aria-current="true"]');
    const last = page.locator('.story-sentence').last();
    await expect(marked).toHaveCount(1);
    await expect(last).not.toHaveAttribute('aria-current');
    await page.evaluate(() => window.scrollTo(0, 0));
    await slider.fill('42');
    await expect(marked).toHaveCount(1);
    await expect(last).toHaveAttribute('aria-current', 'true');
    await expect(last).toBeInViewport({ ratio: 1 });
    const row = (await last.boundingBox())!;
    const bar = (await player.locator('.story-player-card').boundingBox())!;
    expect(row.y + row.height).toBeLessThanOrEqual(bar.y);

    // The browser's voice takes over: its player comes back.
    await page.getByRole('button', { name: t.readingPlayAll }).click();
    await expect(player).toHaveCount(0);
    await expect(
      page.getByRole('region', { name: t.readingPlayer }),
    ).toBeVisible();
    await expect(playPro).toBeVisible();
  });
});
