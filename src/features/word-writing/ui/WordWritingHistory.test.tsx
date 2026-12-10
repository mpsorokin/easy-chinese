// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import type { WordWritingJournal } from '@/entities/word-writing/model/wordWriting.ts';
import { t } from '@/shared/i18n/en.ts';
import WordWritingHistory from '@/features/word-writing/ui/WordWritingHistory.tsx';

const attempt = (
  patch: Partial<WordWritingJournal['attempts'][number]>,
): WordWritingJournal['attempts'][number] => ({
  id: 1,
  mode: 'standard',
  startedAt: 1_700_000_000_000,
  rounds: [],
  passes: [],
  current: { mistakes: [], assisted: false },
  ...patch,
});

it('shows nothing until a series was finished or abandoned', () => {
  const { container, rerender } = render(
    <WordWritingHistory journal={undefined} />,
  );
  expect(container.firstChild).toBeNull();
  rerender(<WordWritingHistory journal={{ word: '你好', attempts: [] }} />);
  expect(container.firstChild).toBeNull();
  rerender(
    <WordWritingHistory
      journal={{
        word: '你好',
        attempts: [attempt({ id: 2 })],
      }}
    />,
  );
  expect(container.firstChild).toBeNull();
});

it('lists a graded series and an unfinished one, newest first', () => {
  render(
    <WordWritingHistory
      journal={{
        word: '你好',
        attempts: [
          attempt({
            id: 1,
            startedAt: 1_700_000_000_000,
            abandonedAt: 1_700_000_100_000,
            passes: [{ mistakes: [0], assisted: false, completedAt: 1 }],
            mode: 'reading',
          }),
          attempt({
            id: 2,
            startedAt: 1_700_000_200_000,
            completedAt: 1_700_000_300_000,
            grade: 3,
            passes: [{ mistakes: [], assisted: false, completedAt: 2 }],
          }),
        ],
      }}
    />,
  );
  expect(screen.getByLabelText(t.wordWritingStars(3))).toBeTruthy();
  expect(screen.getByText(t.wordWritingProgress(1, 4))).toBeTruthy();
  expect(screen.getByText(t.wordWritingHistory)).toBeTruthy();
});
