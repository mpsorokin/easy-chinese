import { yan } from '@/entities/radical/data/yan.ts';
import {
  radicalCardsPath,
  radicalPath,
  radicalQuizPath,
} from '@/shared/config/paths.ts';
import { expect, quizCounter, t, test } from './fixtures.ts';

test.describe('radicals', () => {
  test('a missed character is worked through in the mistakes', async ({
    page,
  }) => {
    await page.goto('/radicals');
    await page.getByRole('link', { name: new RegExp(yan.form) }).click();
    await expect(page).toHaveURL(radicalPath(yan.id));
    await page
      .getByRole('link', { name: new RegExp(t.exercises.meaning.title) })
      .click();
    await expect(page).toHaveURL(radicalQuizPath(yan.id, 'meaning'));

    const asked = await page.locator('.quiz-prompt-text').innerText();
    const char = yan.chars.find(({ c }) => c === asked);
    if (!char) throw new Error(`${asked} is not a character of the radical`);
    const options = page.locator('.quiz-option');
    const texts = await options.allInnerTexts();
    await options.nth(texts.findIndex((text) => text !== char.en)).click();
    await expect(page.getByRole('status')).toContainText(char.en);

    await page.goto(radicalPath(yan.id));
    await page
      .getByRole('link', {
        name: `${t.classMistakes}: ${t.mistakes.pending(1)}`,
      })
      .click();
    await expect(
      page.getByRole('region', { name: t.mistakes.queue }),
    ).toContainText(char.c);
    await page
      .getByRole('link', { name: new RegExp(t.mistakes.drill) })
      .click();

    // One question of each exercise, two of them only heard, in random order.
    const steps = 4;
    for (let i = 1; i <= steps; i++) {
      await expect(quizCounter(page)).toHaveText(t.stepOfTotal(i, steps));
      const play = page.getByRole('button', { name: t.quizPlayAudio });
      if (await options.first().isDisabled()) await play.click();
      const right = await options.allInnerTexts();
      await options
        .nth(right.findIndex((text) => text === char.en || text === char.c))
        .click();
      await expect(
        page.getByRole('status').filter({ hasText: t.quizRight }),
      ).toBeVisible();
    }
    await expect(page.getByText(t.mistakes.allDone)).toBeVisible();
    await page.getByRole('link', { name: t.classMistakes }).last().click();
    await expect(
      page.getByRole('region', { name: t.mistakes.worked }),
    ).toContainText(char.c);
  });

  test('the cards turn by keys, by a swipe and by a tap', async ({ page }) => {
    await page.goto(radicalCardsPath(yan.id));
    const total = yan.chars.length;
    const counter = page.locator('.flashcards-progress > span').last();
    await expect(counter).toHaveText(t.stepOfTotal(1, total));
    await page.keyboard.press('ArrowRight');
    await expect(counter).toHaveText(t.stepOfTotal(2, total));
    await page.keyboard.press('p');
    await expect(
      page.getByRole('button', { name: t.flashcards.hidePinyin }),
    ).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('ArrowLeft');
    await expect(counter).toHaveText(t.stepOfTotal(1, total));

    const card = page.locator('.flashcard-flip');
    const box = (await card.boundingBox())!;
    const y = box.y + box.height / 2;
    await page.mouse.move(box.x + box.width * 0.8, y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.2, y, { steps: 4 });
    await page.mouse.up();
    await expect(counter).toHaveText(t.stepOfTotal(2, total));
    await expect(card).toHaveAttribute('aria-pressed', 'false');
    await card.click();
    await expect(card).toHaveAttribute('aria-pressed', 'true');

    for (let i = 3; i <= total; i++) await page.keyboard.press('ArrowRight');
    await expect(counter).toHaveText(t.stepOfTotal(total, total));
    await page.getByRole('button', { name: t.again }).click();
    await expect(counter).toHaveText(t.stepOfTotal(1, total));
  });

  test('its copybook opens on its characters', async ({ page }) => {
    await page.goto(radicalPath(yan.id));
    await page
      .getByRole('link', { name: new RegExp(t.exercises.write.title) })
      .click();
    await expect(
      page.getByText(t.characterOf(1, yan.chars.length)),
    ).toBeVisible();
    await expect(page.locator('.writer-host svg')).toBeVisible();
  });
});
