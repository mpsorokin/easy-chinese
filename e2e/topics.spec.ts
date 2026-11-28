import {
  answerGeneratedRound,
  expect,
  readStorage,
  t,
  test,
} from './fixtures.ts';

type Progress = { lessons: Record<string, Record<string, { best: number }>> };

test.describe('topics', () => {
  test('a topic becomes the current lesson on the home page', async ({
    page,
  }) => {
    await page.goto('/hsk/1/topics/2');
    const title = await page.getByRole('heading', { level: 1 }).textContent();
    expect(await readStorage(page, 'lastLesson')).toBe('1:2');

    await page.goto('/');
    await expect(
      page.locator('.home-current').getByRole('heading', { level: 2 }),
    ).toHaveText(title ?? '');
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
      .locator('.lesson-ex')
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
      .locator('.lesson-ex')
      .filter({ hasText: t.exercises.write.title })
      .click();
    await expect(page).toHaveURL(/\/hsk\/1\/topics\/1\/write/);
    await expect(page.locator('.writer-host svg')).toBeVisible();
  });
});
