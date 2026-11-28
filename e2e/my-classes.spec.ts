import { expect, goOn, t, test } from './fixtures.ts';

// Class notes come from private-lesson-content/: only the page structure is checked here,
// not the teacher's text.
test.describe('my classes', () => {
  test('lists the classes and opens one', async ({ page }) => {
    await page.goto('/my-classes');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      t.myClasses,
    );
    await page
      .getByRole('link', { name: t.classLessonMaterial, exact: true })
      .first()
      .click();
    await expect(page).toHaveURL(/\/my-classes\/[^/]+$/);
    await expect(
      page.getByRole('navigation', { name: t.classSections }),
    ).toBeAttached();
  });

  test('translation practice runs to the result', async ({ page }) => {
    await page.goto('/my-classes');
    await page
      .getByRole('link', { name: t.classTranslation['zh-en'] })
      .first()
      .click();
    await expect(page).toHaveURL(/\/practice\/zh-en$/);
    await expect(page.getByText(t.classChooseTranslation)).toBeVisible();

    // The round is not saved anywhere: answer with the first option and move on by hand.
    const counter = page.locator('.quiz-top > span:not(.meter)');
    await expect(counter).toHaveText(/^1 \/ \d+$/);
    const total = Number((await counter.textContent())?.split('/')[1]);
    for (let i = 1; i <= total; i++) {
      await expect(counter).toHaveText(t.stepOfTotal(i, total));
      await page.locator('.quiz-option').first().click();
      await expect(
        page.getByRole('status').filter({ hasText: /Correct!|Not/ }),
      ).toBeVisible();
      await goOn(page, true, true);
    }
    await expect(page.locator('.quiz-result')).toContainText(`of ${total}`);
  });

  test('audio practice plays the word before the options open', async ({
    page,
  }) => {
    await page.goto('/my-classes');
    await page
      .getByRole('link', { name: t.classTranslation['listen-en'] })
      .first()
      .click();
    const option = page.locator('.quiz-option').first();
    await expect(option).toBeDisabled();
    await page.getByRole('button', { name: t.quizPlayAudio }).click();
    await expect(option).toBeEnabled();
    await expect(
      page.getByRole('button', { name: t.quizReplayAudio }),
    ).toBeVisible();
  });
});
