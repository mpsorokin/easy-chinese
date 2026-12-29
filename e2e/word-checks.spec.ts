import type { Page } from '@playwright/test';
import {
  answer,
  expect,
  goOn,
  quizCounter,
  readStorage,
  savedQuestions,
  t,
  test,
} from './fixtures.ts';

const words = ['你好', '老师', '学生', '朋友', '苹果', '米饭', '医院'];
const known = Date.now() - 200 * 3_600_000;
const statuses = (page: Page) =>
  readStorage<Record<string, string>>(page, 'vocabulary');

// A question asked by ear opens its options once it has been played.
async function listen(page: Page) {
  await expect(page.locator('.quiz-option').first()).toBeVisible();
  const play = page.locator('.quiz-listening-play');
  if (await play.isVisible()) await play.click();
}

// Answers a round to its result. The first answer is a guess, as the questions can only be
// read once there is one; the others are right, or all wrong with `right` off. A round over
// mistakes grows with every miss and moves on by itself after a right answer.
async function answerAll(
  page: Page,
  key: string,
  { right = true, manual = true } = {},
) {
  await listen(page);
  await page.locator('.quiz-option').first().click();
  let questions = (await savedQuestions(page, key))!;
  const status = page.getByRole('status').filter({ hasText: /Correct!|Not/ });
  await expect(status).toBeVisible();
  const guessed = ((await status.textContent()) ?? '').includes(t.quizRight);
  await goOn(page, guessed, manual);
  for (let i = 1; i < questions.length; i++) {
    await expect(quizCounter(page)).toHaveText(
      t.stepOfTotal(i + 1, questions.length),
    );
    await listen(page);
    const wasRight = await answer(page, questions[i]!, right);
    questions = (await savedQuestions(page, key)) ?? questions;
    await goOn(page, wasRight, manual);
  }
  await expect(page.locator('.result-stats')).toBeVisible();
}

const storage = {
  vocabulary: Object.fromEntries(words.map((w) => [w, 'known'])),
  vocabularyDates: Object.fromEntries(words.map((w) => [w, { known }])),
};

test.describe('known words that waited long enough', () => {
  test.use({ storage });

  test('make a check, which counts in Stats', async ({ page }) => {
    await page.goto('/vocabulary');
    await page.getByRole('link', { name: t.checks.title }).click();
    await page.getByRole('button', { name: t.checks.startCheck }).click();
    await expect(page).toHaveURL(/\/vocabulary\/checks\/check1-/);
    const id = new URL(page.url()).pathname.split('/').at(-1)!;

    // Left before the first exercise, the same check is offered again, after a reload too.
    await page.goto('/vocabulary');
    const checks = page.getByRole('link', { name: t.checks.title });
    await expect(checks).toContainText('Check 1 · 0 of 5 exercises');
    await checks.click();
    const resume = page.getByRole('link', { name: t.checks.resumeCheck });
    await expect(resume).toBeVisible();
    await page.reload();
    await expect(resume).toBeVisible();
    await expect(
      page.getByRole('button', { name: t.checks.startCheck }),
    ).toHaveCount(0);
    await resume.click();
    await expect(page).toHaveURL(new RegExp(`/vocabulary/checks/${id}$`));

    await page
      .getByRole('link', { name: t.classTranslation['zh-en'], exact: true })
      .click();
    await answerAll(page, `check:${id}:zh-en:1`);
    // One exercise is not enough to pass.
    expect(await statuses(page)).toEqual(storage.vocabulary);
    await page.goto('/stats');
    await expect(page.getByText(/^Check 1 · /).first()).toBeVisible();
  });
});

test.describe('a check with one exercise left', () => {
  const id = 'check1-20261224-abc';
  const pool = `/vocabulary/checks/${id}`;
  const done = ['zh-en', 'en-zh', 'listen-zh', 'listen-en'];
  test.use({
    storage: {
      ...storage,
      progress: {
        version: 2,
        chars: {},
        lessons: {},
        checkPools: { [id]: { stage: 'check1', words, at: known + 1 } },
        checkPractice: Object.fromEntries(
          done.map((mode) => [`${id}:${mode}:1`, 5]),
        ),
        checkPracticeStats: Object.fromEntries(
          done.map((mode) => [
            `${id}:${mode}:1`,
            { tries: [{ stars: 5, right: 7, total: 7, at: known + 2 }] },
          ]),
        ),
      },
    },
  });

  test('passes the missed words after their mistakes', async ({ page }) => {
    await page.goto(`${pool}/practice/pronunciation`);
    await answerAll(page, `check:${id}:pronunciation:1`, { right: false });
    await page.goto(pool);
    await expect(page.getByText(t.checks.inMistakes).first()).toBeVisible();
    expect(Object.values((await statuses(page))!)).toContain('known');

    // More than one queue, as a queue has at most six words.
    for (;;) {
      await page.goto(`${pool}/practice/mistakes`);
      const queue = page.locator('.mistakes-start').first();
      await expect(
        queue.or(page.getByText(t.mistakes.empty)).first(),
      ).toBeVisible();
      if (!(await queue.isVisible())) break;
      await queue.click();
      await answerAll(page, `check:${id}:mistakes`, { manual: false });
    }
    await expect
      .poll(() => statuses(page))
      .toEqual(Object.fromEntries(words.map((w) => [w, 'check1'])));
    const dates = await readStorage<Record<string, { check1: number }>>(
      page,
      'vocabularyDates',
    );
    expect(dates?.你好?.check1).toBeGreaterThan(known);
    await page.goto(pool);
    await expect(
      page.getByText(t.checks.allPassed(t.wordStatus.check1)),
    ).toBeVisible();
  });
});
