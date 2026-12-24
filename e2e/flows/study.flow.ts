import type { Question } from '@/entities/exercise/model/exercises.ts';
import {
  answer,
  chapter,
  expect,
  goOn,
  look,
  quizSession,
  t,
  test,
} from './flow.ts';

// A short round with known answers, in place of the ten questions of a real one.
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

test.use({
  storage: {
    sessions: {
      quiz: { '1:c1p1:meaning': quizSession(questions) },
      story: {},
    },
  },
});

test('01-study-a-lesson', async ({ page }) => {
  await page.goto('/');
  await chapter(page, 'Study a lesson', 'HSK 1: dialogues and a quiz');
  await page.getByRole('main').getByRole('link', { name: t.hsk }).click();
  await look(page);
  await page.getByRole('link', { name: t.viewCourse }).click();
  await look(page);
  await page.locator('a[href$="/hsk/1/lessons/1"]').first().click();
  await look(page);

  await page.locator('.course-lesson-start-button').click();
  await look(page);
  await page.getByRole('button', { name: t.readingPinyin }).click();
  await look(page, 1500);
  await page.getByRole('link', { name: t.nextExercise, exact: true }).click();
  await look(page, 1500);

  await page.goto('/hsk/1/lessons/1');
  await page
    .locator('#course-practice .class-action')
    .filter({ hasText: t.exercises.meaning.title })
    .first()
    .click();
  for (const [i, question] of questions.entries()) {
    await expect(
      page.getByText(t.stepOfTotal(i + 1, questions.length), { exact: true }),
    ).toBeVisible();
    await look(page);
    const right = await answer(page, question, i !== 1);
    if (!right) await look(page, 1500);
    await goOn(page, right);
  }
  await expect(page.locator('.quiz-result')).toBeVisible();
  await look(page, 1500);
  await page.getByRole('button', { name: t.quizToLesson }).click();
  await look(page);
});
