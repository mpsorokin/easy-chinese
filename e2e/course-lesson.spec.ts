import { expect, readStorage, t, test } from './fixtures.ts';

type Progress = { journey?: Record<string, { best: number }> };

test.describe('course lesson', () => {
  test('runs the dialogues from start to finish', async ({ page }) => {
    await page.goto('/hsk/1/lessons/1');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      t.lessonN(1),
    );
    await page.locator('.course-lesson-start-button').click();
    await expect(page).toHaveURL(/\/hsk\/1\/lessons\/1\/play\/1$/);

    await page.getByRole('button', { name: t.showPinyinEnglish }).click();
    await expect(
      page.getByRole('button', { name: t.hidePinyinEnglish }),
    ).toHaveAttribute('aria-expanded', 'true');

    const bar = page.getByRole('progressbar', { name: t.lessonProgressLabel });
    const total = Number(await bar.getAttribute('aria-valuemax'));
    expect(total).toBeGreaterThan(0);
    for (let step = 1; step < total; step++) {
      await expect(bar).toHaveAttribute('aria-valuenow', String(step));
      await page
        .getByRole('link', { name: t.nextExercise, exact: true })
        .click();
    }
    await expect(bar).toHaveAttribute('aria-valuenow', String(total));
    await page.getByRole('link', { name: t.finishLesson }).click();

    await expect(page).toHaveURL(/\/hsk\/1\/lessons\/1$/);
    const progress = await readStorage<Progress>(page, 'progress');
    expect(progress?.journey?.['1:c1:story']).toBeTruthy();
  });

  test('offers to continue the dialogues where they were left', async ({
    page,
  }) => {
    await page.goto('/hsk/1/lessons/1/play/1');
    await page.getByRole('link', { name: t.nextExercise, exact: true }).click();
    await expect(page).toHaveURL(/\/play\/2$/);
    // The step is saved by the page once it renders: wait for it before leaving.
    await expect
      .poll(async () => {
        const s = await readStorage<{
          story: Record<string, { step: number }>;
        }>(page, 'sessions');
        return s?.story['1:c1:story']?.step;
      })
      .toBe(2);

    await page.goto('/hsk/1/lessons/1');
    const start = page.locator('.course-lesson-start-button');
    await expect(start).toContainText(/Continue lesson/);
    await start.click();
    await expect(page).toHaveURL(/\/play\/2$/);
  });

  test('practice cards open the quizzes and the copybook', async ({ page }) => {
    await page.goto('/hsk/1/lessons/1');
    const practice = page.locator('#course-practice');
    await practice
      .locator('.lesson-ex')
      .filter({ hasText: t.exercises.meaning.title })
      .first()
      .click();
    await expect(page).toHaveURL(/\/lessons\/1\/quiz\/1\/meaning$/);
    await page.getByRole('link', { name: t.quizToLesson }).click();

    await practice
      .locator('.lesson-ex')
      .filter({ hasText: t.exercises.write.title })
      .first()
      .click();
    await expect(page).toHaveURL(/\/lessons\/1\/write\/1/);
    await expect(page.locator('.writer-host svg')).toBeVisible();
  });
});
