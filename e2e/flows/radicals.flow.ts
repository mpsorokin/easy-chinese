import { yan } from '@/entities/radical/data/yan.ts';
import { radicalPath } from '@/shared/config/paths.ts';
import { chapter, look, t, test } from './flow.ts';

test('04-learn-a-radical', async ({ page }) => {
  await page.goto('/radicals');
  await chapter(page, 'Learn a radical', 'Flashcards, a quiz and its mistakes');
  await page.getByRole('link', { name: new RegExp(yan.form) }).click();
  await look(page);
  await page
    .getByRole('link', { name: new RegExp(t.flashcards.title) })
    .click();
  await look(page);
  await page.getByRole('button', { name: t.flashcards.flipButton }).click();
  await look(page, 1500);
  await page
    .getByRole('button', { name: t.flashcards.examplesEnglish })
    .click();
  await look(page, 1500);
  await page.getByRole('button', { name: t.nextArrow }).click();
  await look(page);

  await page.goto(radicalPath(yan.id));
  await page
    .getByRole('link', { name: new RegExp(t.exercises.meaning.title) })
    .click();
  await look(page);
  const asked = await page.locator('.quiz-prompt-text').innerText();
  const meaning = yan.chars.find(({ c }) => c === asked)?.en;
  const options = page.locator('.quiz-option');
  const texts = await options.allInnerTexts();
  await options.nth(texts.findIndex((text) => text !== meaning)).click();
  await look(page, 1800);

  await page.goto(radicalPath(yan.id));
  await look(page, 600);
  await page
    .getByRole('link', { name: new RegExp(`^${t.classMistakes}`) })
    .click();
  await look(page, 1500);
  await page.getByRole('link', { name: new RegExp(t.mistakes.drill) }).click();
  await look(page, 1500);
});
