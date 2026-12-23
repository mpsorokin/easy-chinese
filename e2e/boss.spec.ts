import { expect, t, test } from './fixtures.ts';

// Three stars in every exercise and part of lessons 1 and 2, writing aside.
const threeStars = Object.fromEntries(
  [1, 2].flatMap((lesson) =>
    ['zh-en', 'en-zh', 'listen-zh', 'listen-en', 'pronunciation'].flatMap(
      (mode) => [1, 2, 3, 4].map((part) => [`${lesson}:${mode}:${part}`, 3]),
    ),
  ),
);
const mistakes = { 'class:1:你好': { at: 1, doneAt: 2 } };
const progress = { version: 2, chars: {}, lessons: {}, mistakes };

test.describe('a boss before its lessons are done', () => {
  test.use({ storage: { progress } });

  test('is locked and says what opens it', async ({ page }) => {
    await page.goto('/my-classes');
    await page.getByRole('link', { name: t.boss.name(2) }).click();
    await expect(page).toHaveURL(/\/my-classes\/boss-2$/);
    await expect(page.getByText(t.boss.rule(3))).toBeVisible();
    await expect(page.locator('.class-exercises')).toHaveCount(0);
    await page.goto('/my-classes/boss-2/practice/zh-en');
    await expect(page).toHaveURL(/\/my-classes\/boss-2$/);
  });
});

test.describe('an open boss', () => {
  test.use({
    storage: { progress: { ...progress, classPractice: threeStars } },
  });

  test('asks the missed word and keeps its own mistakes', async ({ page }) => {
    await page.goto('/my-classes/boss-2');
    await page
      .getByRole('link', { name: t.classTranslation['zh-en'], exact: true })
      .click();
    await expect(page.locator('.quiz-prompt-text')).toHaveText('你好');
    await page.getByRole('button', { name: t.classAddToMistakes }).click();
    await page.getByRole('button', { name: t.nextArrow }).click();
    await page.getByRole('button', { name: t.boss.back }).click();
    await expect(page).toHaveURL(/\/my-classes\/boss-2$/);
    await page
      .getByRole('link', {
        name: `${t.classMistakes}: ${t.mistakes.pending(1)}`,
      })
      .click();
    await expect(page.locator('.mistakes-list')).toContainText('你好');
    await page
      .getByRole('link', { name: new RegExp(t.mistakes.drill) })
      .click();
    // The exercises come in random order.
    await expect(page.locator('.quiz-question')).toBeVisible();
    // The lesson's own list is left alone.
    await page.goto('/my-classes/1/practice/mistakes');
    await expect(page.getByText(t.mistakes.empty)).toBeVisible();
  });
});
