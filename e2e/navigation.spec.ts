import { expect, t, test } from './fixtures.ts';

test.describe('navigation', () => {
  for (const [from, to] of [
    ['/hsk/1/topics', /\/hsk\/1$/],
    ['/hsk/1/lessons', /\/hsk\/1\?tab=lessons$/],
    ['/hsk/1/journey', /\/hsk\/1\?tab=journey$/],
    ['/hsk/1/3', /\/hsk\/1\/topics\/3$/],
    ['/hsk/1/3/meaning', /\/hsk\/1\/topics\/3\/meaning$/],
    ['/no/such/page', /\/$/],
  ] as const)
    test(`redirects ${from}`, async ({ page }) => {
      await page.goto(from);
      await expect(page).toHaveURL(to);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    });

  test('level tabs are kept in the URL', async ({ page }) => {
    await page.goto('/hsk/1');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      t.levelTitle('1'),
    );
    const tab = (name: string) =>
      page.locator('.hsk-tabs').getByRole('button', { name, exact: true });

    await expect(tab(t.tabTopics)).toHaveClass(/\bon\b/);
    await tab(t.tabLessons).click();
    await expect(page).toHaveURL(/\?tab=lessons$/);
    await expect(page.locator(`a[href$="/hsk/1/lessons/1"]`)).toBeVisible();

    await tab(t.tabAllChars).click();
    await expect(page).toHaveURL(/\?tab=chars$/);
    await expect(page.getByPlaceholder(t.search)).toBeVisible();

    await tab(t.tabJourney).click();
    await expect(page).toHaveURL(/\?tab=journey$/);
    await expect(
      page.getByRole('region', { name: t.tabJourney }),
    ).toBeVisible();

    await page.reload();
    await expect(tab(t.tabJourney)).toHaveClass(/\bon\b/);

    await tab(t.tabTopics).click();
    await expect(page).toHaveURL(/\/hsk\/1$/);
  });

  test('back links return through the level list', async ({ page }) => {
    await page.goto('/hsk/1');
    await page.getByRole('link', { name: t.allLevels, exact: true }).click();
    await expect(page).toHaveURL(/\/hsk$/);
    await page
      .getByRole('main')
      .getByRole('link', { name: t.homeLabel, exact: true })
      .click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('deep links open after a reload', async ({ page }) => {
    for (const path of [
      '/hsk/1/topics/2',
      '/hsk/1/lessons/1',
      '/reading',
      '/vocabulary',
      '/stats',
      '/login',
      '/register',
      '/account',
      '/my-classes',
    ]) {
      await page.goto(path);
      await page.reload();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    }
  });
});
