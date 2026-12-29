import type { Page } from '@playwright/test';
import {
  expect,
  readStorage,
  savedQuestions,
  t,
  test,
  writeWord,
} from './fixtures.ts';

const row = (page: Page, word: string) => page.locator(`[id="word-${word}"]`);

// The filters are menus on a phone and buttons on a wider screen.
async function choose(
  page: Page,
  label: string,
  { value, name }: { value: string; name: string },
) {
  await expect(page.locator('.vocabulary-controls')).toBeVisible();
  const menu = page.getByRole('combobox', { name: label });
  if (await menu.isVisible()) await menu.selectOption(value);
  else
    await page
      .getByRole('group', { name: label })
      .getByRole('button', { name })
      .click();
}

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
    const chosen = page
      .getByRole('group', { name: t.vocabularyFilter })
      .locator('[aria-pressed="true"]')
      .or(page.getByRole('combobox', { name: t.vocabularyFilter }))
      .filter({ visible: true });
    await expect(chosen).toContainText(t.wordStatus.learning);
    if (await chosen.evaluate((el) => el instanceof HTMLSelectElement))
      await expect(chosen).toHaveValue('learning');
    // The search is kept in the URL.
    await expect(search).toHaveValue('你好');
    await expect(page.getByRole('status').first()).toHaveText('1 result');
    await search.fill('');
    await expect(page.getByRole('status').first()).toHaveText('1 word');

    await choose(page, t.vocabularyFilter, {
      value: 'known',
      name: t.wordStatus.known,
    });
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

    // Back to the search, on the word that was written.
    await page.getByRole('link', { name: t.vocabulary }).click();
    await expect(page).toHaveURL(/\/vocabulary\?q=/);
    await expect(
      page.getByRole('searchbox', { name: t.vocabularySearch }),
    ).toHaveValue('你们');
    await expect(row(page, '你们').getByRole('link')).toBeFocused();
  });

  for (const [way, leave] of [
    [
      'the close link',
      (page: Page) => page.getByRole('link', { name: t.vocabulary }).click(),
    ],
    ['Back', (page: Page) => page.goBack()],
  ] as const)
    test(`${way} returns from writing to the same word of the list`, async ({
      page,
    }) => {
      await page.goto('/vocabulary');
      await choose(page, t.vocabularyPracticeFilter, {
        value: 'unwritten',
        name: t.vocabularyPractice.unwritten,
      });
      const rows = page.locator('.vocabulary-list > li');
      await expect(rows).toHaveCount(40);
      const more = page.getByRole('button', { name: t.vocabularyShowMore(40) });
      await more.evaluate((button) => button.scrollIntoView({ block: 'end' }));
      await more.press('Enter');
      // The focus goes to the first new word, on the screen.
      const firstNew = rows.nth(40).getByRole('link');
      await expect(firstNew).toBeFocused();
      await expect(firstNew).toBeInViewport({ ratio: 1 });
      // A word past the first portion.
      const id = await page
        .locator('.vocabulary-list > li')
        .nth(70)
        .getAttribute('id');
      const link = page.locator(`[id="${id}"]`).getByRole('link');
      await link.click();
      await expect(page).toHaveURL(/\/vocabulary\/write\//);

      await leave(page);
      await expect(page).toHaveURL(/writing=unwritten/);
      await expect(link).toBeFocused();
      await expect(link).toBeInViewport();
    });
});
