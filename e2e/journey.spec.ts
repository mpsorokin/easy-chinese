import {
  answerGeneratedRound,
  expect,
  readStorage,
  t,
  test,
} from './fixtures.ts';

type Progress = {
  journey?: Record<string, { best: number }>;
  daily?: unknown;
};

test.describe('journey', () => {
  test('the map points at the first step and opens it', async ({ page }) => {
    await page.goto('/hsk/1?tab=journey');
    const map = page.getByRole('region', { name: t.tabJourney });
    await expect(map.locator('.journey-continue')).toBeVisible();

    const current = map.locator('.journey-step[aria-current="step"]');
    await expect(current).toHaveCount(1);
    await current.click();
    await expect(current).toHaveAttribute('aria-expanded', 'true');
    await map
      .locator('.journey-pop')
      .getByRole('link', { name: t.journey.start })
      .click();
    await expect(page).toHaveURL(/\/hsk\/1\/lessons\/1\/play\/1/);
  });

  test('a practice round earns XP and is recorded on the map', async ({
    page,
  }) => {
    test.slow(); // the round ends with a word written by hand
    await page.goto('/hsk/1/journey/practice/1/1');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      t.journey.practiceTitle(1, 1),
    );
    await answerGeneratedRound(page, '1:c1p1:practice');
    await expect(page.locator('.quiz-result-note')).toHaveText(/^\+\d+ XP$/);

    const progress = await readStorage<Progress>(page, 'progress');
    expect(progress?.journey?.['1:c1p1:practice']).toBeTruthy();
    expect(progress?.daily).toBeTruthy();

    await page.getByRole('button', { name: t.journey.toMap }).click();
    await expect(page).toHaveURL(/\/hsk\/1\?tab=journey$/);
    await expect(
      page.locator('.journey-node.kind-practice').first(),
    ).toHaveClass(/state-(started|done|mastered)/);
  });

  test('a checkpoint says whether the lesson is sealed', async ({ page }) => {
    await page.goto('/hsk/1/journey/checkpoint/1');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      t.journey.checkpointTitle(1),
    );
    await answerGeneratedRound(page, '1:c1:checkpoint');
    await expect(page.locator('.journey-seal')).toHaveText(
      new RegExp(`${t.journey.sealed}|${t.journey.notSealed}`),
    );
  });

  test.describe('review', () => {
    test.use({
      storage: {
        progress: {
          version: 2,
          chars: {},
          lessons: {},
          srs: {
            好: { box: 1, due: 1 },
            你: { box: 1, due: 1 },
            我: { box: 1, due: 1 },
          },
        },
      },
    });

    test('reviews the items that are due', async ({ page }) => {
      await page.goto('/hsk/1/journey/review');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        t.journey.review,
      );
      await answerGeneratedRound(page, '1:review');
      await expect(page.locator('.quiz-result-note')).toHaveText(/^\+\d+ XP$/);
    });
  });

  test('review without due items goes back to the map', async ({ page }) => {
    await page.goto('/hsk/1/journey/review');
    await expect(page).toHaveURL(/\/hsk\/1\?tab=journey$/);
  });
});
