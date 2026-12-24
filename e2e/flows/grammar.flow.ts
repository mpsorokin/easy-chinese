import { GRAMMAR_UNITS, unitSessions } from '@/entities/grammar/index.ts';
import { chapter, expect, look, t, test } from './flow.ts';

const g = t.grammar;
const unit = GRAMMAR_UNITS[0]!;

// The words the unit builds on; without them its exercises are closed.
const known = [...'我你他她好大小人水火山口日月书本茶猫狗米'];

test.use({
  storage: {
    vocabulary: Object.fromEntries(known.map((word) => [word, 'known'])),
    progress: {
      version: 2,
      chars: {},
      lessons: {},
      grammarPractice: Object.fromEntries(
        unitSessions(unit)
          .filter(({ session }) => session === 'words')
          .map(({ session, part }) => [`${unit.id}:${session}:${part}`, 5]),
      ),
    },
  },
});

test('05-practise-grammar', async ({ page }) => {
  await page.goto('/grammar');
  await chapter(page, 'Practise grammar', 'A typed answer and its correction');
  await page.getByRole('link', { name: /Talking About Time/ }).click();
  await look(page);
  await page.goto(`/grammar/${unit.id}/reference`);
  await look(page, 1500);
  await page.goto(`/grammar/${unit.id}/practice/grow`);
  const field = page.getByLabel(t.quizText.input);
  await look(page);
  await field.pressSequentially('我喝咖啡', { delay: 180 });
  await field.press('Enter');
  const model = page.locator('.quiz-text-model');
  await expect(model).toBeVisible();
  const right = (await model.textContent())!;
  await look(page, 2000);
  await page.keyboard.press('Enter');
  await look(page);

  await page.goto(`/grammar/${unit.id}`);
  await look(page, 600);
  await page.getByRole('link', { name: /Mistakes/ }).click();
  await look(page);
  await field.pressSequentially(right, { delay: 120 });
  await page.keyboard.press('Enter');
  await expect(page.getByText(t.quizRight)).toBeVisible();
  await look(page);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: g.backToUnit })).toBeVisible();
});
