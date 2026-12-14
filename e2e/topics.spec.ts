import {
  answerGeneratedRound,
  expect,
  readStorage,
  t,
  test,
} from './fixtures.ts';

type Progress = { lessons: Record<string, Record<string, { best: number }>> };

test.describe('topics', () => {
  // The home page shows the latest class; the opened topic is marked on its level instead.
  test('an opened topic is up next on the level page', async ({ page }) => {
    await page.goto('/hsk/1/topics/2');
    // The page stores the topic once it has rendered.
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await readStorage(page, 'lastLesson')).toBe('1:2');

    await page.goto('/hsk/1');
    const next = page.locator('.level-card--next');
    await expect(next).toHaveCount(1);
    await expect(next).toHaveAttribute('href', /\/hsk\/1\/topics\/2$/);
    await expect(next).toContainText(t.nextUp);
  });

  test('previous and next move between topics', async ({ page }) => {
    await page.goto('/hsk/1/topics/2');
    await page.getByRole('link', { name: t.next, exact: true }).click();
    await expect(page).toHaveURL(/\/topics\/3$/);
    await page.getByRole('link', { name: t.prev, exact: true }).click();
    await expect(page).toHaveURL(/\/topics\/2$/);
  });

  test('a topic exercise is recorded in the topic progress', async ({
    page,
  }) => {
    await page.goto('/hsk/1/topics/1');
    await page
      .locator('.class-action')
      .filter({ hasText: t.exercises.meaning.title })
      .click();
    await expect(page).toHaveURL(/\/hsk\/1\/topics\/1\/meaning$/);

    await answerGeneratedRound(page, '1:1:meaning');
    const progress = await readStorage<Progress>(page, 'progress');
    expect(progress?.lessons['1:1']?.meaning).toBeTruthy();

    await page.getByRole('button', { name: t.quizToLesson }).click();
    await expect(page).toHaveURL(/\/hsk\/1\/topics\/1$/);
  });

  test('the topic copybook opens on its characters', async ({ page }) => {
    await page.goto('/hsk/1/topics/1');
    await page
      .locator('.class-action')
      .filter({ hasText: t.exercises.write.title })
      .click();
    await expect(page).toHaveURL(/\/hsk\/1\/topics\/1\/write/);
    await expect(page.locator('.writer-host svg')).toBeVisible();
  });
});
