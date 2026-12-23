import {
  expect,
  readStorage,
  savedQuestions,
  t,
  test,
  writeWord,
} from './fixtures.ts';

test.describe('vocabulary', () => {
  test('search, mark a word as learning and find it under its status', async ({
    page,
  }) => {
    await page.goto('/vocabulary');
    // The Chinese kicker in the heading is decorative (aria-hidden).
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(
      t.vocabulary,
    );
    const search = page.getByRole('searchbox', { name: t.vocabularySearch });
    await search.fill('你好');
    await expect(page.getByRole('status').first()).toHaveText(/\d+ results?/);

    const status = page.getByRole('combobox', {
      name: t.wordStatusLabel('你好'),
    });
    await status.selectOption('learning');
    expect(await readStorage(page, 'vocabulary')).toMatchObject({
      你好: 'learning',
    });

    // A word in Learning makes Learning the filter the page opens on.
    await page.reload();
    const filters = page.getByRole('group', { name: t.vocabularyFilter });
    await expect(
      filters.getByRole('button', { name: t.wordStatus.learning }),
    ).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('status').first()).toHaveText('1 word');

    await filters.getByRole('button', { name: t.wordStatus.known }).click();
    await expect(page.getByText(t.vocabularyEmptyStatus.known)).toBeVisible();
  });

  test('an answer, a wrong one too, moves its word to Learning', async ({
    page,
  }) => {
    await page.goto('/hsk/1/lessons/1/quiz/1/meaning');
    await page.locator('.quiz-option').first().click();
    const item = (await savedQuestions(page, '1:c1p1:meaning'))?.[0]?.item;
    if (!item) throw new Error('no word asked');
    await expect
      .poll(() => readStorage(page, 'vocabulary'))
      .toEqual({ [item]: 'learning' });
  });

  test('an unknown search offers to clear it', async ({ page }) => {
    await page.goto('/vocabulary');
    await page
      .getByRole('searchbox', { name: t.vocabularySearch })
      .fill('qqqqqq');
    await expect(page.getByText(t.vocabularyEmpty)).toBeVisible();
    await page.getByRole('button', { name: t.vocabularyClearSearch }).click();
    await expect(
      page.getByRole('searchbox', { name: t.vocabularySearch }),
    ).toHaveValue('');
  });

  test('a word is written by hand to the end of its series', async ({
    page,
  }) => {
    test.slow();
    await page.goto('/vocabulary');
    await page
      .getByRole('searchbox', { name: t.vocabularySearch })
      .fill('你们');
    await page
      .getByRole('link', { name: t.wordWritingStart, exact: true })
      .first()
      .click();
    await expect(page).toHaveURL(/\/vocabulary\/write\//);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      t.quizWriteWord,
    );
    await writeWord(page, '你们');
    await expect(page.locator('.quiz-passes')).toHaveText(
      t.wordWritingProgress(8, 8),
    );
    await expect(page.locator('.quiz-write .writer-host')).toHaveCount(0);
    expect(await readStorage(page, 'wordWriting')).toBeTruthy();

    await page.getByRole('link', { name: t.vocabulary }).click();
    await expect(page).toHaveURL(/\/vocabulary$/);
  });
});
