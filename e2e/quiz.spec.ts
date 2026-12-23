import type { Question } from '@/entities/exercise/model/exercises.ts';
import {
  answer,
  answerGeneratedRound,
  answerRound,
  expect,
  goOn,
  quizCounter,
  quizSession,
  readStorage,
  t,
  test,
} from './fixtures.ts';

type Progress = {
  lessons: Record<string, Record<string, { best: number }>>;
  srs?: Record<string, unknown>;
};

const KEY = '1:c1p1:meaning';
const URL = '/hsk/1/lessons/1/quiz/1/meaning';

// A fixed round (same shapes as QuizRunner.test.tsx), so the answers are known.
const questions = [
  {
    kind: 'choice',
    prompt: '学',
    hint: 'xué',
    options: ['to study', 'teacher', 'good', 'big'],
    answer: 0,
    reveal: '学 · xué — to study',
  },
  {
    kind: 'choice',
    mode: 'toWord',
    optionLang: 'zh',
    prompt: 'classmate',
    options: ['老师', '同学', '中文', '学习'],
    answer: 1,
    reveal: '同学 · tóngxué — classmate',
  },
  {
    kind: 'build',
    mode: 'gap',
    prompt: 'to study',
    hint: 'xuéxí',
    cells: ['学', '习'],
    blanks: [0, 1],
    tiles: ['中', '习', '语', '学', '文'],
    tileLang: 'zh',
    reveal: '学习',
  },
] as Question[];

const counter = quizCounter;

test.describe('quiz with a known round', () => {
  test.use({
    storage: {
      sessions: { quiz: { [KEY]: quizSession(questions) }, story: {} },
    },
  });

  test('all right: three stars and the card is marked done', async ({
    page,
  }) => {
    await page.goto(URL);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      `${t.lessonN(1)} · ${t.partN(1)} · ${t.exercises.meaning.title}`,
    );
    await answerRound(page, KEY, { seeded: questions });

    await expect(
      page.getByRole('heading', { name: t.quizDone(5) }),
    ).toBeVisible();
    await expect(page.getByText(t.quizScore(3, 3))).toBeVisible();
    const progress = await readStorage<Progress>(page, 'progress');
    expect(progress?.lessons['1:c1p1']?.meaning?.best).toBe(3);

    await page.getByRole('button', { name: t.quizToLesson }).click();
    await expect(page).toHaveURL(/\/hsk\/1\/lessons\/1$/);
    await expect(
      page
        .locator('#course-practice .class-action')
        .filter({ hasText: t.exercises.meaning.title })
        .first(),
    ).toHaveAttribute('aria-description', '5 out of 5 stars');
  });

  test('a wrong answer shows the mistake and waits for Next', async ({
    page,
  }) => {
    await page.goto(URL);
    await answerRound(page, KEY, {
      rights: [true, false, true],
      seeded: questions,
    });
    await expect(page.getByText(t.quizScore(2, 3))).toBeVisible();
    await expect(page.getByText('67%')).toBeVisible();
    await page.locator('.quiz-mistakes summary').click();
    await expect(page.locator('.quiz-mistakes li')).toContainText(
      questions[1]?.reveal ?? '',
    );
  });

  test('a round left half-way resumes after a reload', async ({ page }) => {
    await page.goto(URL);
    const [first] = questions;
    if (!first) throw new Error('no question');
    await goOn(page, await answer(page, first));
    await expect(counter(page)).toHaveText(t.stepOfTotal(2, 3));

    await page.reload();
    await expect(counter(page)).toHaveText(t.stepOfTotal(2, 3));
    await expect(page.getByText('classmate')).toBeVisible();
  });

  test('again starts a new round', async ({ page }) => {
    await page.goto(URL);
    await answerRound(page, KEY, { seeded: questions });
    await page.getByRole('button', { name: t.round.retry }).click();
    await expect(counter(page)).toHaveText(/^1 \/ \d+$/);
  });
});

test.describe('generated quiz', () => {
  for (const ex of ['meaning', 'pinyin', 'words', 'pick'] as const)
    test(`answers a generated ${ex} round`, async ({ page }) => {
      const key = `1:c1p1:${ex}`;
      await page.goto(`/hsk/1/lessons/1/quiz/1/${ex}`);
      await answerGeneratedRound(page, key);
      const progress = await readStorage<Progress>(page, 'progress');
      expect(progress?.lessons['1:c1p1']?.[ex]).toBeTruthy();
      expect(Object.keys(progress?.srs ?? {}).length).toBeGreaterThan(0);
    });
});
