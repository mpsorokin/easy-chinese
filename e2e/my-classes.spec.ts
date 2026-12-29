import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { classLessonSummary } from '../scripts/vite-class-summary.ts';
import { expect, goOn, readStorage, t, test } from './fixtures.ts';

type ClassLessonApi = typeof import('@/entities/class-lesson/index.ts');
type ClassLesson = ClassLessonApi['classLessons'][number];

// Playwright's loader cannot import the lesson module (JSON and import.meta.glob),
// so the real glossary is loaded through Vite, once per worker.
let glosses: Promise<Map<string, string>> | undefined;
const zhEnGlosses = () => (glosses ??= loadZhEnGlosses());

function loadZhEnGlosses(): Promise<Map<string, string>> {
  return withFirstClass(
    (mod, lesson) =>
      new Map(mod.classTranslationWords(lesson).map(({ w, en }) => [w, en])),
  );
}

async function withFirstClass<T>(
  read: (mod: ClassLessonApi, lesson: ClassLesson) => T,
): Promise<T> {
  const server = await createServer({
    configFile: false,
    root: fileURLToPath(new URL('..', import.meta.url)),
    appType: 'custom',
    plugins: [classLessonSummary()],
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
    return read(mod, lesson);
  } finally {
    await server.close();
  }
}

// Class notes come from private-lesson-content/: only the page structure is checked here,
// not the teacher's text.
test.describe('my classes', () => {
  test('prints a separate lesson PDF for laoshi', async ({ page }) => {
    await page.goto('/my-classes');
    await page.getByRole('link', { name: t.classOpenLesson }).first().click();
    const button = page.getByRole('button', { name: t.results.print });
    await button.click();
    const dialog = page.getByRole('dialog', { name: t.results.dialogTitle });
    await dialog.getByRole('button', { name: t.cancel }).click();
    await expect(button).toBeFocused();
    await button.click();
    const download = page.waitForEvent('download');
    await dialog.getByRole('button', { name: t.printLaoshi }).click();
    expect((await download).suggestedFilename()).toMatch(
      /^easy-chinese-lesson-\d+-results-\d{4}-\d{2}-\d{2}-laoshi\.pdf$/,
    );
    await expect(dialog.getByRole('status')).toContainText(t.results.done);
  });

  test('closes the medal rules from the backdrop and returns focus', async ({
    page,
  }) => {
    await page.goto('/my-classes');
    const rules = page.getByRole('button', { name: t.medals.rulesTitle });
    await rules.click();
    const dialog = page.getByRole('dialog', { name: t.medals.rulesTitle });
    await expect(
      dialog.getByText(t.medals.platinum, { exact: true }),
    ).toBeVisible();
    await page.mouse.click(5, 5);
    await expect(dialog).toBeHidden();
    await expect(rules).toBeFocused();
  });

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

  test.describe('class journey with a due HSK review', () => {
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

    test('resumes the same class question from home and returns to the class journey', async ({
      page,
    }) => {
      await page.goto('/my-classes');
      await page.getByRole('link', { name: t.journey.viewJourney }).click();
      await expect(page).toHaveURL('/my-classes/journey');
      const current = page.locator('a[aria-current="step"]');
      await expect(current).toHaveAttribute(
        'href',
        '/my-classes/1/practice/zh-en?from=journey',
      );
      await page.goto('/my-classes/1/practice/zh-en');
      await page.locator('.quiz-option').first().click();
      await expect(page.getByRole('status')).toBeVisible();
      await page.goto('/');
      await page.getByRole('link', { name: t.journey.resume }).click();
      await expect(page).toHaveURL('/my-classes/1/practice/zh-en?from=journey');
      const counter = page.locator('.quiz-top > span:not(.meter)');
      // The feedback was not left yet: the round opens on it.
      await expect(counter).toHaveText(/^1 \/ \d+$/);
      await page.getByRole('button', { name: t.nextArrow }).click();
      await expect(counter).toHaveText(/^2 \/ \d+$/);
      const prompt = await page.locator('.quiz-prompt-text').innerText();
      await page.getByRole('link', { name: t.classJourneyBack }).click();
      await expect(page).toHaveURL('/my-classes/journey');
      await expect(current).toContainText(t.journey.resume);
      await current.click();
      await expect(page.locator('.quiz-prompt-text')).toHaveText(prompt);
      await expect(counter).toHaveText(/^2 \/ \d+$/);
    });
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

    // The character on screen is the prompt, so use its gloss from the lesson.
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
      history?: Record<string, { answers: number }>;
      srs?: Record<string, unknown>;
      classPractice?: Record<string, number>;
    }>(page, 'progress');
    expect(
      Object.values(progress?.history ?? {}).map((day) => day.answers),
    ).toEqual([total]);
    expect(progress?.srs ?? {}).toEqual({});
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

  test('listening hides the word and asks for its characters', async ({
    page,
  }) => {
    await page.goto('/my-classes/1');
    await page
      .getByRole('link', { name: t.classTranslation['listen-zh'] })
      .first()
      .click();
    await expect(page).toHaveURL(/\/my-classes\/1\/practice\/listen-zh/);
    await expect(page.locator('.class-translation-instruction')).toHaveText(
      t.quizListenChoose,
    );
    await expect(page.locator('.quiz-prompt-text')).toHaveCount(0);
    const options = page.locator('.quiz-option');
    await expect(options).toHaveCount(4);
    await expect(options.first()).toHaveText(/\p{Script=Han}/u);
    await options.first().click();
    await expect(page.locator('.quiz-prompt-text')).toBeVisible();
    await expect(page.getByRole('button', { name: t.nextArrow })).toBeVisible();
  });

  test('pronunciation previews the options and saves stars after answering', async ({
    page,
  }) => {
    const { id, answers } = await withFirstClass((mod, lesson) => ({
      id: lesson.id,
      answers: new Map(
        mod
          .classPronunciationQuestions(mod.classTranslationWords(lesson))
          .map((q) => [q.prompt, q.options[q.answer]!]),
      ),
    }));
    await page.goto(`/my-classes/${id}`);
    await page.getByRole('link', { name: t.classPronunciation }).click();
    await expect(page).toHaveURL(`/my-classes/${id}/practice/pronunciation`);

    const question = page.locator('.quiz-prompt-text');
    await expect(question).toHaveText(/^\p{Script=Han}+$/u);
    await expect(page.locator('.quiz-prompt button')).toHaveCount(0);
    const speakers = page.getByRole('button', { name: /^Play / });
    await expect(speakers).toHaveCount(4);
    for (const speaker of await speakers.all()) await speaker.click();
    await expect(page.getByRole('button', { name: t.nextArrow })).toHaveCount(
      0,
    );

    const counter = page.locator('.quiz-top > span:not(.meter)');
    await expect(counter).toHaveText(/^1 \/ \d+$/);
    const total = Number((await counter.textContent())?.split('/')[1]);
    for (let i = 1; i <= total; i++) {
      await expect(counter).toHaveText(t.stepOfTotal(i, total));
      const pinyin = answers.get(await question.innerText());
      if (!pinyin) throw new Error('No reading for the word');
      await page.getByRole('button', { name: pinyin, exact: true }).click();
      await expect(page.getByRole('status')).toContainText(t.quizRight);
      await goOn(page, true, true);
    }
    await expect(page.locator('.quiz-result')).toContainText(
      t.quizScore(total, total),
    );
    await page.getByRole('button', { name: t.classBackToLesson }).click();
    await expect(
      page.getByRole('link', { name: t.classPronunciation }),
    ).toHaveAttribute('aria-description', '5 out of 5 stars');
  });
});
