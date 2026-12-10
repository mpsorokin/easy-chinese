import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { expect, goOn, readStorage, t, test } from './fixtures.ts';

type ClassLessonApi = typeof import('@/entities/class-lesson/index.ts');

// Playwright's loader cannot import the lesson module (JSON and import.meta.glob),
// so the real glossary is loaded through Vite, once per worker.
let glosses: Promise<Map<string, string>> | undefined;
const zhEnGlosses = () => (glosses ??= loadZhEnGlosses());

async function loadZhEnGlosses(): Promise<Map<string, string>> {
  const server = await createServer({
    configFile: false,
    root: fileURLToPath(new URL('..', import.meta.url)),
    appType: 'custom',
    logLevel: 'error',
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    resolve: {
      alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) },
    },
  });
  try {
    const mod = (await server.ssrLoadModule(
      '/src/entities/class-lesson/index.ts',
    )) as ClassLessonApi;
    const lesson = mod.classLessons.find((item) =>
      mod.canPracticeClass(mod.classTranslationWords(item), 'zh-en'),
    );
    if (!lesson) throw new Error('no class has translation practice');
    return new Map(
      mod.classTranslationWords(lesson).map((word) => [word.w, word.en]),
    );
  } finally {
    await server.close();
  }
}

// Class notes come from private-lesson-content/: only the page structure is checked here,
// not the teacher's text.
test.describe('my classes', () => {
  test('lists the classes and opens one', async ({ page }) => {
    await page.goto('/my-classes');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      t.myClasses,
    );
    await page.getByRole('link', { name: t.classOpenLesson }).first().click();
    await expect(page).toHaveURL(/\/my-classes\/\d+$/);
    await page.reload();
    await expect(
      page.getByRole('navigation', { name: t.classSections }),
    ).toBeAttached();
    await expect(
      page.getByRole('heading', { name: t.exercisesLabel }),
    ).toBeVisible();
    await page.getByRole('link', { name: t.myClasses }).click();
    await expect(page).toHaveURL(/\/my-classes$/);
  });

  test('translation practice runs to the result', async ({ page }) => {
    const gloss = await zhEnGlosses();

    await page.goto('/my-classes');
    await page.getByRole('link', { name: t.classOpenLesson }).first().click();
    await page
      .getByRole('link', { name: t.classTranslation['zh-en'] })
      .first()
      .click();
    await expect(page).toHaveURL(/\/practice\/zh-en$/);
    await expect(page.getByText(t.classChooseTranslation)).toBeVisible();

    // The round is not saved. The character on screen is the prompt, so the
    // gloss from the lesson is the right English option.
    const counter = page.locator('.quiz-top > span:not(.meter)');
    await expect(counter).toHaveText(/^1 \/ \d+$/);
    const total = Number((await counter.textContent())?.split('/')[1]);
    for (let i = 1; i <= total; i++) {
      await expect(counter).toHaveText(t.stepOfTotal(i, total));
      const word = await page.locator('.quiz-prompt-text').innerText();
      const english = gloss.get(word);
      if (!english) throw new Error(`no gloss for ${word}`);
      await page.getByRole('button', { name: english, exact: true }).click();
      await expect(page.getByRole('status')).toContainText(t.quizRight);
      await goOn(page, true, true);
    }
    await expect(page.locator('.quiz-result')).toContainText(
      t.quizScore(total, total),
    );
    const lesson = new URL(page.url()).pathname.match(
      /\/my-classes\/(\d+)\/practice\/zh-en$/,
    )?.[1];
    const progress = await readStorage<{
      classPractice?: Record<string, number>;
    }>(page, 'progress');
    expect(progress?.classPractice?.[`${lesson}:zh-en:1`]).toBe(5);
    await page.getByRole('button', { name: t.classBackToLesson }).click();
    await expect(page).toHaveURL(`/my-classes/${lesson}`);
    await expect(
      page.getByRole('link', { name: t.classTranslation['zh-en'] }),
    ).toHaveAttribute('aria-description', '5 out of 5 stars');
  });

  test('audio practice plays the word before the options open', async ({
    page,
  }) => {
    await page.goto('/my-classes');
    await page.getByRole('link', { name: t.classOpenLesson }).first().click();
    await page
      .getByRole('link', { name: t.classTranslation['listen-en'] })
      .first()
      .click();
    const option = page.locator('.quiz-option').first();
    await expect(option).toBeDisabled();
    await page.getByRole('button', { name: t.quizPlayAudio }).click();
    await expect(option).toBeEnabled();
    await expect(
      page.getByRole('button', { name: t.quizReplayAudio }),
    ).toBeVisible();
  });
});
