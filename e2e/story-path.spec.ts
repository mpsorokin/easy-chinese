// Story Path from Home to the seal: the steps in turn, mistakes and their repeat, the
// story behind a step, and the way there from a class and from a story.
import type { Page } from '@playwright/test';
import {
  pathChapterPath,
  pathPracticePath,
  pathResultPath,
  pathReviewPath,
  pathStepPath,
  storyPathPath,
  storyPathStoriesPath,
} from '@/shared/config/paths.ts';
import type { Question } from '@/entities/exercise/model/exercises.ts';
import type { StoryPathProgress } from '@/entities/story-path/model/pathProgress.ts';
import {
  answer,
  expect,
  quizCounter,
  readStorage,
  savedQuestions,
  t,
  test,
} from './fixtures.ts';

const CHAPTER = 'lesson-11';
const STEPS = [
  'vocabulary',
  'translation',
  'build',
  'connection',
  'plot',
  'role',
  'scene',
  'challenge',
];
const s = t.storyPath;

// A chapter with its first `count` steps passed; `wrong` are the tasks still to repeat.
const passed = (
  count: number,
  wrong: readonly string[] = [],
  chapter = CHAPTER,
): StoryPathProgress => {
  const result = (last: 'right' | 'wrong') => ({
    first: last,
    at: 1000,
    last,
    lastAt: 1000,
    tries: 1,
  });
  return {
    [chapter]: {
      at: 2000,
      steps: Object.fromEntries(
        STEPS.slice(0, count).map((step) => [step, 1000]),
      ),
      tasks: Object.fromEntries(wrong.map((id) => [id, result('wrong')])),
    },
  };
};

const path = async (page: Page) =>
  (await readStorage<StoryPathProgress>(page, 'storyPath'))?.[CHAPTER];

const next = (page: Page) =>
  page.getByRole('button', { name: t.nextArrow }).click();

// Answers the questions of a round. Nothing shows the right answer before the first pick,
// so that one is a guess; then the saved round tells the rest. Returns those it missed.
async function answerQuestions(page: Page, round: string) {
  await expect(quizCounter(page)).toHaveText(/^1 \/ \d+$/);
  const total = Number((await quizCounter(page).textContent())?.split('/')[1]);
  const status = page.getByRole('status').filter({ hasText: /Correct!|Not/ });
  // A sentence takes several tiles, and only the last one answers.
  while (!(await status.count()))
    await page
      .locator('.quiz-option:enabled, .quiz-tile:enabled')
      .first()
      .click();
  const questions = (await savedQuestions(page, round))!;
  const missed = (await status.textContent())?.includes(t.quizRight)
    ? []
    : [questions[0]!];
  await next(page);
  for (let i = 1; i < total; i++) {
    await expect(quizCounter(page)).toHaveText(t.stepOfTotal(i + 1, total));
    if (!(await answer(page, questions[i]!))) missed.push(questions[i]!);
    await next(page);
  }
  return missed;
}

// Answers a question met before; its options may now stand in another order.
async function answerAgain(page: Page, question: Question) {
  if (question.kind === 'choice')
    await page
      .locator('.quiz-option')
      .filter({ hasText: question.options[question.answer] })
      .first()
      .click();
  else if (question.kind === 'build')
    for (const cell of question.cells)
      await page
        .locator('.quiz-tile:enabled')
        .getByText(cell, { exact: true })
        .first()
        .click();
  await expect(
    page.getByRole('status').filter({ hasText: t.quizRight }),
  ).toBeVisible();
  await next(page);
}

async function sayAll(page: Page) {
  const total = Number((await quizCounter(page).textContent())?.split('/')[1]);
  for (let i = 0; i < total; i++) {
    await expect(quizCounter(page)).toHaveText(t.stepOfTotal(i + 1, total));
    await page.locator('.path-tiles button').first().click();
    await page
      .getByRole('button', {
        name: new RegExp(`${s.showOriginal}|${s.showModel}`),
      })
      .click();
    await page.getByRole('button', { name: s.independently }).click();
  }
}

test('a chapter is passed from Home to its seal, whatever was missed on the way', async ({
  page,
}) => {
  test.setTimeout(150_000);
  await page.goto('/');
  await page.getByRole('link', { name: s.title, exact: true }).first().click();
  await expect(page).toHaveURL(storyPathPath);
  await page.locator(`a[href$="${pathChapterPath(CHAPTER)}"]`).click();
  await expect(page).toHaveURL(pathChapterPath(CHAPTER));
  await page
    .locator('.path-banner')
    .getByRole('link', { name: s.start })
    .click();

  const missed: Question[] = [];
  for (const [index, step] of STEPS.entries()) {
    await expect(page).toHaveURL(pathStepPath(CHAPTER, step));
    const start = page.getByRole('button', { name: s.startQuestions });
    if (step === 'plot' || step === 'scene') await start.click();
    await expect(quizCounter(page)).toBeVisible();
    if (step !== 'role' && step !== 'challenge')
      missed.push(...(await answerQuestions(page, `path:${CHAPTER}:${step}`)));
    if (await page.locator('.path-say').isVisible()) await sayAll(page);
    const last = index === STEPS.length - 1;
    if (last) break;
    await expect(page.getByRole('heading', { name: s.stepDone })).toBeVisible();
    if (index === 0) {
      await page.reload();
      await expect(
        page.getByRole('heading', { name: s.stepDone }),
      ).toBeVisible();
    }
    await page.getByRole('link', { name: s.nextStep }).click();
  }

  // Every step is passed. With something missed the seal waits for the hard tasks.
  await expect
    .poll(async () => Object.keys((await path(page))!.steps).length)
    .toBe(8);
  expect(missed.length).toBeGreaterThan(0);
  expect((await path(page))!.seal).toBeUndefined();
  await page.getByRole('link', { name: s.seeResult }).click();
  await expect(
    page.getByRole('heading', { name: s.chapterDone }),
  ).toBeVisible();
  await page.getByRole('link', { name: s.review(missed.length) }).click();
  await expect(page).toHaveURL(pathReviewPath(CHAPTER));
  for (const [index, question] of missed.entries()) {
    await expect(quizCounter(page)).toHaveText(
      t.stepOfTotal(index + 1, missed.length),
    );
    await answerAgain(page, question);
  }
  await expect(page.getByRole('heading', { name: s.sealEarned })).toBeVisible();
  const seal = (await path(page))!.seal;
  expect(seal).toBeTruthy();

  // It stays after a reload, and Home counts it once.
  await page.reload();
  await page.goto('/');
  await expect(page.locator('.story-path-tile')).toContainText(s.seals(1, 11));
});

test.describe('with a chapter under way', () => {
  test.use({ storage: { storyPath: passed(4) } });

  test('locked steps lead back, passed ones open again', async ({ page }) => {
    await page.goto(pathStepPath(CHAPTER, 'role'));
    await expect(page).toHaveURL(pathChapterPath(CHAPTER));
    await expect(page.locator('.step-locked a')).toHaveCount(0);
    await expect(page.locator('.step-locked')).toHaveCount(3);
    await page.goto(pathResultPath(CHAPTER));
    await expect(page).toHaveURL(pathChapterPath(CHAPTER));
    await page.goto(pathStepPath(CHAPTER, 'vocabulary'));
    await expect(page).toHaveURL(pathStepPath(CHAPTER, 'vocabulary'));
  });

  test('a step goes on from the same question after a reload', async ({
    page,
  }) => {
    await page.goto('/');
    await page.locator('.story-path-tile-cta').click();
    await expect(page).toHaveURL(pathStepPath(CHAPTER, 'plot'));
    await page.getByRole('button', { name: s.startQuestions }).click();
    await page.locator('.quiz-option').first().click();
    await next(page);
    await expect(quizCounter(page)).toHaveText(/^2 \//);
    const question = await page.locator('.quiz-option').allTextContents();
    await page.reload();
    await expect(quizCounter(page)).toHaveText(/^2 \//);
    expect(await page.locator('.quiz-option').allTextContents()).toEqual(
      question,
    );
    expect(Object.keys((await path(page))!.tasks)).toHaveLength(1);
  });

  test('the story opens at the lines of the step, keeps its place and leads back', async ({
    page,
  }) => {
    await page.goto(pathStepPath(CHAPTER, 'plot'));
    await page.getByRole('link', { name: /^Read lines/ }).click();
    const marked = page.locator('.story-sentence-marked');
    await expect(marked).toHaveCount(9);
    await expect(marked.first()).toBeInViewport();

    await page
      .locator('.story-sentence')
      .nth(9)
      .evaluate((row) => {
        row.scrollIntoView({ block: 'start' });
      });
    await expect
      .poll(
        async () =>
          (
            await readStorage<{ reading: Record<string, number> }>(
              page,
              'storyPathPlaces',
            )
          )?.reading['the-invitation-i-cant-accept'] ?? 0,
      )
      .toBe(9);
    // The way back stays by the player, and a look at the start does not lose the place.
    const back = page
      .locator('.story-player')
      .getByRole('link', { name: s.backToExercise });
    await expect(back).toBeInViewport();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400); // the place is saved after the scroll stops
    await expect(back).toBeInViewport();
    await back.click();
    await expect(page).toHaveURL(pathStepPath(CHAPTER, 'plot'));
    await expect(
      page.getByRole('link', { name: s.readOn(10), exact: true }),
    ).toBeVisible();
    // Only opening the story passes nothing.
    expect(Object.keys((await path(page))!.steps)).toHaveLength(4);
  });
});

test.describe('left on the way through a step', () => {
  test.use({ storage: { storyPath: passed(4) } });

  test('the result counts the mistakes made before a reload', async ({
    page,
  }) => {
    const round = `path:${CHAPTER}:plot`;
    await page.goto(pathStepPath(CHAPTER, 'plot'));
    await page.getByRole('button', { name: s.startQuestions }).click();
    await page.locator('.quiz-option').first().click();
    const questions = (await savedQuestions(page, round))!;
    await next(page);
    await answer(page, questions[1]!, false);
    await next(page);
    await page.reload();
    for (let i = 2; i < questions.length; i++) {
      await expect(quizCounter(page)).toHaveText(
        t.stepOfTotal(i + 1, questions.length),
      );
      await answer(page, questions[i]!);
      if (i < questions.length - 1) await next(page);
    }
    // Left on the feedback of the last answer, the step still shows its result.
    await page.reload();
    await expect(page.getByRole('heading', { name: s.stepDone })).toBeVisible();
    const results = Object.values((await path(page))!.tasks);
    const right = results.filter(({ first }) => first === 'right').length;
    expect(right).toBeLessThan(questions.length);
    await expect(
      page.getByText(s.results(right, questions.length)),
    ).toBeVisible();
    await expect(page.getByText(s.allRight)).toHaveCount(0);
  });
});

test.describe('with a sentence half built', () => {
  test.use({ storage: { storyPath: passed(2) } });

  test('the words already placed survive a reload', async ({ page }) => {
    await page.goto(pathStepPath(CHAPTER, 'build'));
    const built = page.locator('.quiz-built > span');
    await page.locator('.quiz-tile:enabled').first().click();
    await page.locator('.quiz-tile:enabled').first().click();
    const words = await built.allTextContents();
    expect(words.filter(Boolean)).toHaveLength(2);
    await page.reload();
    await expect(built).toHaveText(words);
    await page.locator('.quiz-undo').click();
    await page.reload();
    await expect(built.first()).toHaveText(words[0]!);
    await expect(page.locator('.quiz-tile:disabled')).toHaveCount(1);
  });
});

test.describe('with several hard tasks', () => {
  const hard = ['vocabulary/时间', 'vocabulary/恐怕', 'plot/reason'];
  test.use({ storage: { storyPath: passed(8, hard) } });

  test('a saved review leaves out what was put right since', async ({
    page,
  }) => {
    await page.goto(pathReviewPath(CHAPTER));
    await page.locator('.quiz-option').first().click();
    await next(page);
    await expect(quizCounter(page)).toHaveText('2 / 3');
    const questions = (await savedQuestions(page, `path:${CHAPTER}:review`))!;
    // The second one is put right in its own step.
    const [, second] = hard;
    await page.evaluate(
      ([chapter, task]) => {
        const saved = JSON.parse(localStorage.getItem('hanzi:storyPath')!);
        saved[chapter!].tasks[task!].last = 'right';
        localStorage.setItem('hanzi:storyPath', JSON.stringify(saved));
      },
      [CHAPTER, second],
    );
    await page.reload();
    await expect(quizCounter(page)).toHaveText('2 / 2');
    await answer(page, questions[2]!);
    await next(page);
    await expect(
      page.getByRole('heading', {
        name: new RegExp(`${s.reviews.review.done}|${s.sealEarned}`),
      }),
    ).toBeVisible();
  });
});

test.describe('with an answer being written', () => {
  test.use({ storage: { storyPath: passed(5) } });

  test('the draft survives a reload, and "Practise again" queues the task', async ({
    page,
  }) => {
    await page.goto(pathStepPath(CHAPTER, 'role'));
    const input = page.getByLabel(s.input);
    await page.locator('.path-tiles button').nth(0).click();
    await page.locator('.path-tiles button').nth(1).click();
    const draft = await input.inputValue();
    expect(draft).not.toBe('');
    await page.reload();
    await expect(input).toHaveValue(draft);

    await page.getByRole('button', { name: s.showOriginal }).click();
    await expect(page.locator('.path-original')).toBeVisible();
    await page.reload();
    await page.getByRole('button', { name: s.practiseAgain }).click();
    await expect(quizCounter(page)).toHaveText(/^2 \//);
    expect(
      Object.values((await path(page))!.tasks).map(({ last }) => last),
    ).toEqual(['wrong']);
  });

  test('the hint is remembered as help, and the next task starts from its top', async ({
    page,
  }) => {
    await page.goto(pathStepPath(CHAPTER, 'role'));
    await page.getByRole('button', { name: s.hint, exact: true }).click();
    await page.reload();
    await page.getByRole('button', { name: s.showOriginal }).click();
    await expect(
      page.getByRole('button', { name: s.independently }),
    ).toHaveCount(0);
    await page.getByRole('button', { name: s.withTheHint }).click();
    await expect(quizCounter(page)).toHaveText(/^2 \//);
    await expect(page.locator('.path-scene')).toBeInViewport({ ratio: 1 });
    await expect(quizCounter(page)).toBeInViewport();

    // It is not a hard task: it is kept to be done once more without help.
    await page.goto(pathChapterPath(CHAPTER));
    await page.getByRole('link', { name: s.practise(1) }).click();
    await expect(page).toHaveURL(pathPracticePath(CHAPTER));
    await sayAll(page);
    await expect(page.getByText(s.reviews.practice.clear)).toBeVisible();
  });
});

test.describe('with the last step of the first chapter to do', () => {
  test.use({ storage: { storyPath: passed(7, [], 'lesson-1') } });

  test('a denial is not taken for the answer', async ({ page }) => {
    await page.goto(pathStepPath('lesson-1', 'challenge'));
    await page.getByLabel(s.input).fill('我明天不忙。你呢？');
    await page.getByRole('button', { name: s.showModel }).click();
    const list = page.locator('.path-checklist li');
    await expect(list.nth(0)).toContainText(s.opposite);
    await expect(list.nth(1)).toHaveClass('found');
    // The learner still judges the answer.
    await expect(
      page.getByRole('button', { name: s.independently }),
    ).toBeEnabled();
  });
});

test.describe('with one hard task left', () => {
  test.use({ storage: { storyPath: passed(8, ['role/refuse']) } });

  test('the map shows it in words, and the next chapter is open', async ({
    page,
  }) => {
    await page.goto(storyPathPath);
    await expect(page.locator('.state-review')).toContainText(s.states.review);
    await page.goto(pathResultPath(CHAPTER));
    await expect(page.getByText(s.sealHint)).toBeVisible();
    await page.goto(pathStepPath('lesson-2', 'vocabulary'));
    await expect(quizCounter(page)).toBeVisible();
  });
});

test('a class, a story and Story Path lead to each other', async ({ page }) => {
  await page.goto('/my-classes/11');
  await page.locator('.path-link').click();
  await expect(page).toHaveURL(pathChapterPath(CHAPTER));
  await page.getByRole('link', { name: s.notes }).click();
  await expect(page).toHaveURL('/my-classes/11');

  await page.goto(pathChapterPath(CHAPTER));
  await page.locator('.path-two-stories a').first().click();
  await expect(page).toHaveURL(/\/reading\/.+\/the-invitation-i-cant-accept$/);
  await page.locator('.path-link').click();
  await expect(page).toHaveURL(pathChapterPath(CHAPTER));

  // Every story of the list opens itself, and has its exercise beside it.
  await page.goto(storyPathStoriesPath);
  const stories = page.locator('.path-stories li');
  await expect(stories).toHaveCount(22);
  await stories.nth(1).locator('.path-story').click();
  await expect(page).toHaveURL(/\/reading\/.+\/evening-after-work$/);
  await page.goBack();
  await stories.nth(1).locator('.path-story-exercise').click();
  await expect(page).toHaveURL(pathChapterPath('lesson-1'));
});

test('a story opened from Reading has nothing of Story Path in its text', async ({
  page,
}) => {
  await page.goto('/reading/hsk-0/my-new-classmate/read');
  await expect(page.locator('.story-sentence').first()).toBeVisible();
  await expect(page.locator('.path-visit, .story-sentence-marked')).toHaveCount(
    0,
  );
  await expect(page.locator('.story-line-recorded')).toHaveCount(0);
});

// A word to listen to, saved before the voice was gone.
const HEARD: Question = {
  kind: 'choice',
  mode: 'listen',
  optionLang: 'zh',
  prompt: '时间',
  hint: 'shíjiān',
  options: ['空', '时间', '恐怕', '可以'],
  answer: 1,
  reveal: '时间 shíjiān time',
  audio: { text: '时间' },
  mistake: 'vocabulary/时间',
} as Question;

for (const voice of ['no speech', 'no Chinese voice'] as const)
  test.describe(`with ${voice}`, () => {
    test.use({
      storage: {
        storyPath: passed(8, ['vocabulary/恐怕', 'vocabulary/时间']),
        sessions: {
          quiz: {
            [`path:${CHAPTER}:review`]: {
              questions: [{ ...HEARD, mistake: 'vocabulary/恐怕' }, HEARD],
              answers: [{ right: true, reveal: '恐怕' }],
              at: Date.now(),
            },
          },
          story: {},
        },
      },
    });

    test('a word to listen to is read instead', async ({ page }) => {
      await page.addInitScript((none) => {
        if (none) {
          Object.defineProperty(window, 'speechSynthesis', {
            value: undefined,
          });
          Reflect.deleteProperty(window, 'speechSynthesis');
        } else
          window.speechSynthesis.getVoices = () => [
            { lang: 'en-US', name: 'English' } as SpeechSynthesisVoice,
          ];
      }, voice === 'no speech');
      await page.goto(pathReviewPath(CHAPTER));
      // The word is the question now, and its meanings are the answers.
      await expect(page.locator('.quiz-prompt-text')).toHaveText('时间');
      await expect(page.locator('.quiz-option')).toHaveCount(4);
      await expect(page.locator('.quiz-option-zh')).toHaveCount(0);
      if (voice === 'no Chinese voice')
        await expect(page.getByText(s.noSound)).toBeVisible();
    });
  });

test.describe('without a voice or the recordings', () => {
  test.use({ storage: { storyPath: passed(5) } });

  test('the exercises still work', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'speechSynthesis', { value: undefined });
      Reflect.deleteProperty(window, 'speechSynthesis');
      Reflect.deleteProperty(window, 'SpeechSynthesisUtterance');
    });
    await page.route('**/*.ogg', (route) => route.abort());
    await page.goto(pathStepPath(CHAPTER, 'vocabulary'));
    await answerQuestions(page, `path:${CHAPTER}:vocabulary`);
    await expect(page.getByRole('heading', { name: s.stepDone })).toBeVisible();
    await page.goto(pathStepPath(CHAPTER, 'role'));
    await sayAll(page);
    await expect(page.getByRole('heading', { name: s.stepDone })).toBeVisible();
  });
});
