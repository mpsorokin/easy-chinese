// @vitest-environment jsdom
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import {
  checkMistakeSource,
  classMistakeSource,
  getProgress,
  pendingItems,
  saveCheckPool,
} from '@/entities/practice/index.ts';
import { t } from '@/shared/i18n/en.ts';
import ClassWritingPage, { CheckWritingPage } from './ClassWritingPage.tsx';
import { renderRoute } from '@/shared/lib/test/router.tsx';

vi.mock('@/entities/hanzi/model/useCharData.ts', () => ({
  useCharData: () => ({ status: 'ready', retry: () => {} }),
}));

vi.mock('@/entities/hanzi/ui/WritingCell.tsx', () => ({
  // A click writes the character, badly.
  default: ({
    onComplete,
  }: {
    onComplete: (result: { totalMistakes: number }) => void;
  }) => (
    <button type="button" onClick={() => onComplete({ totalMistakes: 9 })}>
      write
    </button>
  ),
}));

function renderWriting(entry: string) {
  return renderRoute(
    [
      {
        path: '/my-classes/:lesson/write/:part?',
        element: <ClassWritingPage />,
      },
      {
        path: '/vocabulary/checks/:pool/write',
        element: <CheckWritingPage />,
      },
      { path: '/my-classes/:lesson?', element: <p>catalog</p> },
    ],
    entry,
  );
}

afterEach(() => {
  cleanup();
  localStorage.clear();
});

it('sends an unknown class back to the catalog', () => {
  const { router } = renderWriting('/my-classes/99999/write');
  expect(router.state.location.pathname).toBe('/my-classes');
});

it('sends an unknown part back to the lesson', () => {
  const { router } = renderWriting('/my-classes/1/write/99');
  expect(router.state.location.pathname).toBe('/my-classes/1');
});

it('opens the writing round for a class', () => {
  renderWriting('/my-classes/1/write');
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
    t.classWriting,
  );
  expect(screen.getByText(t.classWritingInstruction)).toBeTruthy();
});

// Writes the first word of the round, every time with mistakes.
function writeBadly() {
  const next = () => screen.queryByRole('button', { name: t.nextArrow });
  for (let i = 0; i < 40 && !next(); i++)
    fireEvent.click(screen.getByRole('button', { name: 'write' }));
  fireEvent.click(next()!);
}

it('puts a badly written word on the mistakes of a class, but not of a check', async () => {
  const waiting = (scope: string) =>
    pendingItems(getProgress().mistakes, scope);
  renderWriting('/my-classes/1/write');
  await screen.findByRole('button', { name: 'write' });
  writeBadly();
  expect(waiting(classMistakeSource(1))).toHaveLength(1);
  cleanup();

  // Writing is optional there: it must not hold back a word that has passed the rest.
  const id = 'check1-20261224-abc';
  const words = ['朋友', '老师', '学生', '中国', '今天', '明天'];
  saveCheckPool(id, { stage: 'check1', words, at: 1 });
  renderWriting(`/vocabulary/checks/${id}/write`);
  await screen.findByRole('button', { name: 'write' });
  const before = getProgress().history;
  writeBadly();
  expect(getProgress().history).not.toEqual(before); // it still counts as practice
  expect(waiting(checkMistakeSource(id))).toEqual([]);
});
