import { latestClassLesson } from '@/entities/class-catalog/model/classCatalog.ts';
import { expect, quizCounter, readStorage, t, test } from './fixtures.ts';

test.describe('home', () => {
  test('links to every section', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(
      t.appTitle,
    );

    const sections = [
      [t.hsk, /\/hsk$/, t.hsk],
      [t.myClasses, /\/my-classes$/, t.myClasses],
      [t.reading, /\/reading$/, t.reading],
      [t.homeVocabulary, /\/vocabulary$/, t.vocabulary],
      [t.radicals, /\/radicals$/, t.radicals],
      [t.homeStats, /\/stats$/, t.stats.title],
    ] as const;
    for (const [action, url, heading] of sections) {
      await page.getByRole('main').getByRole('link', { name: action }).click();
      await expect(page).toHaveURL(url);
      await expect(page.getByRole('heading', { level: 1 })).toContainText(
        heading,
      );
      await page.goBack();
      await expect(
        page.getByRole('heading', { level: 1 }),
      ).toHaveAccessibleName(t.appTitle);
    }
  });

  test('one tap goes on with the grammar round left last', async ({ page }) => {
    await page.goto('/');
    const card = page.locator('.journey-card');
    await expect(
      card.getByRole('link', { name: t.journey.startLesson }),
    ).toBeVisible();

    await page.goto('/grammar/unit-1/practice/words');
    await page.locator('.quiz-option').first().click();
    const feedback = page.getByRole('status').filter({ hasText: /\S/ });
    const said = await feedback.first().textContent();
    // Left on the feedback, the round comes back to it.
    await page.goto('/');
    await card.getByRole('link', { name: t.journey.resume }).click();
    await expect(quizCounter(page)).toHaveText(/^1 /);
    await expect(feedback.first()).toHaveText(said!);
    await page.getByRole('button', { name: t.nextArrow }).click();
    await expect(quizCounter(page)).toHaveText(/^2 /);
    const question = await page.locator('.quiz-question').textContent();

    await page.goto('/');
    await expect(card).toContainText(/Question 2 of \d+/);
    await card.getByRole('link', { name: t.journey.resume }).click();
    await expect(page).toHaveURL(/\/grammar\/unit-1\/practice\/words/);
    await expect(quizCounter(page)).toHaveText(/^2 /);
    await expect(page.locator('.quiz-question')).toHaveText(question!);

    // The page of the unit offers the same round.
    await page.goto('/grammar/unit-1');
    await page.getByRole('link', { name: /^Resume: / }).click();
    await expect(quizCounter(page)).toHaveText(/^2 /);

    // Home, open in one tab, follows what is done in another.
    await page.goto('/');
    await expect(card).toContainText(/Question 2 of \d+/);
    const other = await page.context().newPage();
    await other.goto('/grammar/unit-1/practice/words');
    await other.locator('.quiz-option').first().click();
    await other.getByRole('button', { name: t.nextArrow }).click();
    await expect(quizCounter(other)).toHaveText(/^3 /);
    await expect(card).toContainText(/Question 3 of \d+/);
  });

  test('opens My Classes scrolled to the latest class', async ({ page }) => {
    const latest = latestClassLesson();
    expect(latest).toBeTruthy();
    await page.goto('/');
    await page.getByRole('link', { name: t.myClasses }).click();
    await expect(page).toHaveURL(/\/my-classes$/);
    await expect(page.locator(`#class-${latest!.id}`)).toBeInViewport();
  });

  test('writing tools open the selected level without another prompt', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByRole('main').getByRole('link', { name: t.hsk }).click();
    await expect(page.getByText(t.otherLevels)).toBeVisible();
    await expect(page.getByRole('link', { name: /HSK 2/ })).toHaveCount(0);
    await page.getByRole('link', { name: t.viewCourse }).click();
    await expect(page).toHaveURL(/\/hsk\/1\?tab=lessons$/);
    await page.getByRole('link', { name: t.freeWrite }).click();
    await expect(page).toHaveURL(/\/hsk\/1\?tab=chars&mode=write$/);
    await expect(
      page.getByRole('button', { name: t.presetPrint, exact: true }),
    ).toHaveCount(0);
    await page.goBack();
    await page.getByRole('link', { name: t.printPdf }).click();
    await expect(page).toHaveURL(/\/hsk\/1\?tab=chars$/);
    await page
      .getByRole('button', { name: t.presetPrint, exact: true })
      .click();
    await expect(page.getByRole('dialog')).toBeVisible();
  });

  test('dark theme is switched on and kept after a reload', async ({
    page,
  }) => {
    await page.goto('/');
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'light');
    const toggle = page.getByRole('switch', { name: t.darkTheme });
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    await expect(html).toHaveAttribute('data-theme', 'dark');
    expect(await readStorage(page, 'theme')).toBe('dark');

    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await page.getByRole('main').getByRole('link', { name: t.hsk }).click();
    await page.getByRole('link', { name: t.viewCourse }).click();
    await expect(page.getByRole('link', { name: t.freeWrite })).toBeVisible();
    await expect(page.getByRole('link', { name: t.printPdf })).toBeVisible();
    await expect(html).toHaveAttribute('data-theme', 'dark');
  });
});
