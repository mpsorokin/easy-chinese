// @vitest-environment jsdom
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { yan } from '@/entities/radical/data/yan.ts';
import { radicalKey } from '@/entities/radical/model/radicals.ts';
import { getProgress } from '@/entities/practice/model/progressStore.ts';
import { loadQuiz } from '@/entities/practice/model/sessionStore.ts';
import { radicalPath, radicalsPath } from '@/shared/config/paths.ts';
import { t } from '@/shared/i18n/en.ts';
import RadicalQuizPage from './RadicalQuizPage.tsx';
import { renderRoute } from '@/shared/lib/test/router.tsx';

vi.mock('@/entities/hanzi/ui/WritingCell.tsx', () => ({
  default: () => <div className="writer-host" />,
}));

function renderQuiz(entry: string) {
  return renderRoute(
    [
      {
        path: '/radicals/:radical/quiz/:exercise',
        element: <RadicalQuizPage />,
      },
      { path: '/radicals/:radical?', element: <p>radicals</p> },
    ],
    entry,
  );
}

const answerWrong = () => {
  const prompt = document.querySelector('.quiz-prompt-text')?.textContent ?? '';
  const right = yan.chars.find((c) => c.c === prompt)!.en;
  const wrong = [...document.querySelectorAll('button.quiz-option')].find(
    (button) => button.textContent !== right,
  )!;
  fireEvent.click(wrong);
  fireEvent.click(screen.getByRole('button', { name: t.nextArrow }));
};

it('sends an unknown radical back to the list', () => {
  const { router } = renderQuiz('/radicals/nope/quiz/meaning');
  expect(router.state.location.pathname).toBe(radicalsPath);
});

it('sends writing and an unknown exercise back to the radical', () => {
  const write = renderQuiz(`/radicals/${yan.id}/quiz/write`);
  expect(write.router.state.location.pathname).toBe(radicalPath(yan.id));
  cleanup();
  const junk = renderQuiz(`/radicals/${yan.id}/quiz/nope`);
  expect(junk.router.state.location.pathname).toBe(radicalPath(yan.id));
  cleanup();
  const pinyin = renderQuiz(`/radicals/${yan.id}/quiz/pinyin`);
  expect(pinyin.router.state.location.pathname).toBe(radicalPath(yan.id));
});

it('opens the meaning → character and audio → meaning quizzes', () => {
  for (const ex of ['toChar', 'listenMeaning'] as const) {
    renderQuiz(`/radicals/${yan.id}/quiz/${ex}`);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      `${t.radicalLabel} ${yan.form} · ${t.exercises[ex].title}`,
    );
    cleanup();
  }
});

it('runs the meaning quiz under the radical session and saves the grade', () => {
  const { router } = renderQuiz(`/radicals/${yan.id}/quiz/meaning`);
  const session = `${radicalKey(yan.id)}:meaning`;
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
    `${t.radicalLabel} ${yan.form} · ${t.exercises.meaning.title}`,
  );
  expect(
    screen
      .getByRole('link', {
        name: `${t.radicalBack}: ${t.radicalLabel} ${yan.form}`,
      })
      .getAttribute('href'),
  ).toBe(radicalPath(yan.id));

  answerWrong();
  expect(loadQuiz(session)?.answers).toHaveLength(1);
  const [missed, ...more] = Object.keys(getProgress().mistakes ?? {});
  expect(missed).toMatch(new RegExp(`^${radicalKey(yan.id)}:.$`, 'u'));
  expect(more).toEqual([]);
  for (let i = 1; i < yan.chars.length; i++) answerWrong();

  expect(screen.getByRole('heading', { name: t.quizDone(0) })).toBeTruthy();
  expect(getProgress().lessons[radicalKey(yan.id)]?.meaning).toMatchObject({
    best: 1,
    stars: 0,
  });
  expect(loadQuiz(session)).toBeUndefined();

  fireEvent.click(screen.getByRole('button', { name: t.round.retry }));
  expect(document.querySelector('.quiz-prompt-text')).toBeTruthy();
  fireEvent.click(
    screen.getByRole('link', {
      name: `${t.radicalBack}: ${t.radicalLabel} ${yan.form}`,
    }),
  );
  expect(router.state.location.pathname).toBe(radicalPath(yan.id));
});
