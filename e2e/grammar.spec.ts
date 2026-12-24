import type { Page } from '@playwright/test';
import {
  GRAMMAR_UNITS,
  sessionTitle,
  UNIT_CARDS,
  unitSessions,
} from '@/entities/grammar/index.ts';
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

const g = t.grammar;
const unit = GRAMMAR_UNITS[0]!;
const KNOWN = Object.fromEntries(
  [...'我你他她好大小人水火山口日月书本茶猫狗米'].map((w) => [w, 'known']),
);
const rounds = (sessions: readonly string[], stars: number) => ({
  version: 2,
  chars: {},
  lessons: {},
  grammarPractice: Object.fromEntries(
    unitSessions(unit)
      .filter(({ session }) => sessions.includes(session))
      .map(({ session, part }) => [`${unit.id}:${session}:${part}`, stars]),
  ),
});
const TEXT =
  '我每天早上喝咖啡。我今天下午买东西。我看书明天晚上。我后天上午十点见朋友。';

// The two written questions on one missed item, the first of them missed again.
async function workThrough(page: Page) {
  const field = page.getByLabel(t.quizText.input);
  await field.fill('不知道');
  await field.press('Enter');
  // The comparison with the model answer is still open after a reload.
  await page.reload();
  await expect(page.locator('.quiz-text-model')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(quizCounter(page)).toHaveText('2 / 3');
  const questions = await savedQuestions(
    page,
    'grammar:unit-1:written:mistakes',
  );
  for (const question of questions!.slice(1)) {
    if (question.kind !== 'text') throw new Error('not a text question');
    await field.fill(question.answer);
    await field.press('Enter');
    await expect(page.getByText(t.quizRight)).toBeVisible();
    await page.keyboard.press('Enter');
  }
  await expect(page.getByText(t.mistakes.allDone)).toBeVisible();
}

test.describe('from the course to an open unit', () => {
  test.use({ storage: { vocabulary: KNOWN } });

  test('the round over the words opens the exercises', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('main').getByRole('link', { name: g.title }).click();
    await expect(page.getByRole('heading', { name: g.heading })).toBeVisible();
    await expect(page.getByText(g.soon)).toHaveCount(
      UNIT_CARDS.length - GRAMMAR_UNITS.length,
    );
    await page.getByRole('link', { name: /Talking About Time/ }).click();
    const gate = page.getByText(g.gateWords(3, sessionTitle(unit.id, 'words')));
    await expect(gate).toBeVisible();

    await page.goto(`/grammar/${unit.id}/practice/swap`);
    await expect(page).toHaveURL(`/grammar/${unit.id}`);
    await page.getByRole('link', { name: /^Start/ }).click();
    await expect(quizCounter(page)).toHaveText(`1 / ${unit.words.length}`);
    await page.locator('.quiz-option').first().click();
    await page.getByRole('button', { name: t.nextArrow }).click();
    const questions = (await savedQuestions(page, 'grammar:unit-1:words:1'))!;
    for (const question of questions.slice(1)) {
      await answer(page, question);
      await goOn(page, true, true);
    }
    await page.getByRole('button', { name: g.backToUnit }).click();
    await expect(gate).toBeHidden();
    await expect(page.getByRole('link', { name: 'Swap' })).toBeVisible();
  });
});

test.describe('an open unit', () => {
  test.use({
    storage: {
      vocabulary: KNOWN,
      progress: rounds(['words'], 5),
    },
  });

  test('a missed answer waits in the mistakes until it is right', async ({
    page,
  }) => {
    await page.goto(`/grammar/${unit.id}/practice/grow`);
    const field = page.getByLabel(t.quizText.input);
    await expect(field).toBeFocused();
    await field.fill('不知道');
    await field.press('Enter');
    await expect(page.getByText(t.quizText.different)).toBeVisible();
    const model = await page.locator('.quiz-text-model').textContent();
    // The comparison is still open after a reload, with the answer in it.
    await page.reload();
    await expect(page.locator('.quiz-text-model')).toHaveText(model!);
    await expect(field).toHaveValue('不知道');
    await page.keyboard.press('Enter');
    await expect(quizCounter(page)).toHaveText('2 / 10');

    await page.goto(`/grammar/${unit.id}`);
    await page.getByRole('link', { name: /Mistakes/ }).click();
    // Once is not enough: the exercise itself and another on its rule, without a hint.
    await expect(quizCounter(page)).toHaveText('1 / 2');
    await expect(
      page.getByRole('button', { name: t.quizText.clue }),
    ).toBeHidden();
    await workThrough(page);
    await page.getByRole('link', { name: g.backToUnit }).last().click();
    await expect(page.getByRole('link', { name: /Mistakes/ })).toBeHidden();
  });

  test('prints its results', async ({ page }) => {
    await page.goto(`/grammar/${unit.id}`);
    await page.getByRole('button', { name: t.results.print }).click();
    const dialog = page.getByRole('dialog', { name: t.results.dialogTitle });
    await expect(dialog).toContainText(t.results.unitHint);
    const download = page.waitForEvent('download');
    await dialog.getByRole('button', { name: t.printGo }).click();
    expect((await download).suggestedFilename()).toMatch(
      /^easy-chinese-grammar-unit-1-results-\d{4}-\d{2}-\d{2}\.pdf$/,
    );
    await expect(dialog.getByRole('status')).toContainText(t.results.done);
  });

  test('a dictation is only heard until it is answered', async ({ page }) => {
    await page.goto(`/grammar/${unit.id}/practice/phrases/3`);
    const prompt = page.locator('.quiz-prompt');
    await expect(prompt.getByText(g.ask.dictation)).toBeVisible();
    await expect(prompt.locator('.quiz-prompt-text')).toBeHidden();
    await page.getByRole('button', { name: t.quizText.clue }).click();
    const english = await page.locator('.quiz-text-clue').textContent();
    const phrase = unit.phrases.find(({ en }) => en === english)!;
    const text = phrase.zh.replaceAll(' ', '');
    await page.getByLabel(t.quizText.input).fill(text);
    await page.keyboard.press('Enter');
    await expect(page.getByText(t.quizRight)).toBeVisible();
    await expect(prompt.locator('.quiz-prompt-text')).toHaveText(text);
  });

  test('a missed dictation is heard again in the mistakes', async ({
    page,
  }) => {
    await page.goto(`/grammar/${unit.id}/practice/phrases/3`);
    const field = page.getByLabel(t.quizText.input);
    await field.fill('不知道');
    await field.press('Enter');
    await expect(page.locator('.quiz-text-model')).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(quizCounter(page)).toHaveText(`2 / ${unit.phrases.length}`);

    await page.goto(`/grammar/${unit.id}/practice/mistakes`);
    const prompt = page.locator('.quiz-prompt');
    await expect(prompt.getByText(g.ask.dictation)).toBeVisible();
    await expect(prompt.locator('.quiz-prompt-text')).toBeHidden();
    await workThrough(page);
    await page.goto(`/grammar/${unit.id}`);
    await expect(page.getByRole('link', { name: /Mistakes/ })).toBeHidden();
  });

  test('a text is handed in, assessed by an AI and corrected', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto(`/grammar/${unit.id}/writing`);
    const field = page.getByRole('textbox', { name: g.text });
    const submit = page.getByRole('button', { name: g.submit });
    await expect(submit).toBeDisabled();
    await page
      .getByRole('button', { name: g.addStarter('我每天早上') })
      .click();
    await page.getByRole('button', { name: g.addStarter('喝咖啡') }).click();
    await expect(field).toHaveValue('我每天早上喝咖啡');
    await field.fill(TEXT);
    await page.reload();
    await expect(field).toHaveValue(TEXT);
    await submit.click();

    await expect(page.getByText(g.writingPending)).toBeVisible();
    await page.getByRole('button', { name: g.copyAll }).click();
    await expect(page.getByText(g.copied)).toBeVisible();
    const prompt = await page.evaluate(() => navigator.clipboard.readText());
    expect(prompt).toContain(TEXT);
    const submissionId = /unit-1:w-[a-z\d]{8}/.exec(prompt)![0];

    const result = {
      format: 'easy-chinese-writing-v1',
      submissionId,
      scores: {
        task: 5,
        grammar: 4,
        wordOrder: 3,
        vocabulary: 4,
        coherence: 9,
      },
      errors: [
        {
          original: '我看书明天晚上',
          correction: '我明天晚上看书',
          category: 'time placement',
          rule: 'placement',
          explanation: 'The time stands before the verb.',
        },
      ],
      correctedText: TEXT.replace('我看书明天晚上', '我明天晚上看书'),
      summary: 'Good.',
    };
    const answerField = page.getByLabel(g.stepPaste);
    const save = page.getByRole('button', { name: g.save });
    await answerField.fill(JSON.stringify(result));
    await save.click();
    await expect(page.getByRole('alert')).toContainText(g.criteria.coherence);
    expect(
      Object.values(
        (await readStorage<Record<string, { assessments: unknown[] }>>(
          page,
          'grammarWritings',
        ))!,
      )[0]?.assessments,
    ).toEqual([]);

    result.scores.coherence = 4;
    await answerField.fill(
      `Here:\n\`\`\`json\n${JSON.stringify(result)}\n\`\`\``,
    );
    await save.click();
    await expect(page.getByText(g.total(20, 25))).toBeVisible();
    await expect(page.locator('mark')).toHaveText('我看书明天晚上1');
    await page.reload();
    await expect(page.getByText(g.total(20, 25))).toBeVisible();

    await page.getByRole('button', { name: g.rewrite }).click();
    await expect(page.getByText(g.revising)).toBeVisible();
    await expect(field).toHaveValue(TEXT);
  });
});

test.describe('the boss', () => {
  test.use({
    storage: {
      vocabulary: KNOWN,
      progress: rounds(
        unitSessions(unit)
          .map(({ session }) => session)
          .filter((session) => session !== 'boss'),
        4,
      ),
      grammarWritings: {
        'unit-1:w-abcd1234': {
          id: 'unit-1:w-abcd1234',
          unit: 'unit-1',
          text: TEXT,
          at: 1,
          assessments: [],
        },
      },
    },
  });

  test('gives no hints, then shows the mistakes and the medal', async ({
    page,
  }) => {
    await page.goto(`/grammar/${unit.id}`);
    await page
      .getByRole('link', { name: g.sessions.boss.title })
      .last()
      .click();
    const total = unit.drills.boss.flat().length;
    for (let i = 0; i < total; i++) {
      if (i === 1) {
        // The first answer was wrong; only the end may tell.
        await page.goto(`/grammar/${unit.id}`);
        await expect(page.getByRole('link', { name: /Mistakes/ })).toBeHidden();
        await page.goBack();
      }
      await expect(quizCounter(page)).toHaveText(t.stepOfTotal(i + 1, total));
      const exercise = unit.drills.boss.flat()[i]!;
      if (exercise.type === 'choice') {
        if (exercise.listen) {
          await expect(page.getByText(exercise.prompt)).toBeHidden();
          await page.getByRole('button', { name: t.quizPlayAudio }).click();
        }
        const right = page.locator('.quiz-option', { hasText: exercise.right });
        await (i ? right : page.locator('.quiz-option').first()).click();
        continue;
      }
      const words = exercise.zh.split(' ');
      if (exercise.type === 'order')
        for (const word of words)
          await page.getByRole('button', { name: word, exact: true }).click();
      else {
        await expect(
          page.getByRole('button', { name: t.quizText.clue }),
        ).toBeHidden();
        await page.getByLabel(t.quizText.input).fill(words.join(''));
        await page.keyboard.press('Enter');
      }
    }
    await expect(page.locator('.result-stats dd').first()).toHaveText(
      new RegExp(`^1[67] / ${total}$`),
    );
    await page.getByRole('button', { name: g.backToUnit }).click();
    await expect(page.getByText(t.medals.gold, { exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: /Mistakes/ })).toBeVisible();
    // The text still waits for its assessment.
    await expect(page.getByText(g.allDone)).toBeHidden();
  });
});
