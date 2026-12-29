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

  test.describe('at every width', () => {
    // The widths are set here, so once is enough.
    test.skip(({ isMobile }) => isMobile);

    for (const width of [759, 760, 820, 1024, 1139, 1140])
      test(`one main menu is on screen at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        const menus = page
          .locator('.tab-bar, .side-nav')
          .filter({ visible: true });
        for (const path of ['/', '/grammar/unit-1', '/hsk/1?tab=chars']) {
          await page.goto(path);
          await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
          await expect(menus).toHaveCount(1);
        }
        await menus
          .getByRole('link', { name: t.account.title, exact: true })
          .click();
        await expect(page).toHaveURL('/account');

        await page.goto('/reading/hsk-0/my-new-friend/read');
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        await expect(menus).toHaveCount(0);
      });

    test('the bottom bar does not cover what sticks above it', async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1024, height: 900 });
      await page.goto('/hsk/1?tab=chars');
      await page.locator('.hsk-card').last().click();
      await page.getByRole('button', { name: t.write }).click();
      await expect(page).toHaveURL(/\/write\/1\?set=/);
      await expect(page.locator('.writer-host').first()).toBeVisible();
    });
  });

  test('the main menu opens the sections and leaves the exercises alone', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/');
    // The bottom bar or the side panel: the other one is hidden at this width.
    const menu = page.getByRole('navigation', { name: t.tabBar.label });
    await expect(menu).toHaveCount(1);
    const bar = [
      [t.tabBar.classes, '/my-classes'],
      [t.hsk, '/hsk'],
      [t.reading, '/reading'],
      [t.account.title, '/account'],
    ] as const;
    // A phone opens these from Home.
    const panel = [
      [t.homeVocabulary, '/vocabulary'],
      [t.grammar.title, '/grammar'],
      [t.radicals, '/radicals'],
      [t.homeStats, '/stats'],
    ] as const;
    const items = isMobile ? bar : [...bar, ...panel];
    await expect(menu.getByRole('link')).toHaveCount(items.length + 1);
    for (const [name, path] of items) {
      const link = menu.getByRole('link', { name, exact: true });
      await link.click();
      await expect(page).toHaveURL(path);
      await expect(link).toHaveAttribute('aria-current', 'page');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    }
    // A page inside a section is still marked as that section's.
    await page.goto('/hsk/1/lessons/1');
    await expect(
      menu.getByRole('link', { name: t.hsk, exact: true }),
    ).toHaveAttribute('aria-current', 'true');
    await page.goto('/hsk/1/lessons/1/quiz/1/meaning');
    await expect(page.locator('.quiz-question')).toBeVisible();
    await expect(menu).toHaveCount(0);
  });
});
