// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, expect, it, vi } from 'vitest';
import { HSK1_LEVEL } from '@/entities/hanzi/model/hsk.ts';
import { t } from '@/shared/i18n/en.ts';
import VocabularyWritingPage from '@/pages/vocabulary-writing/ui/VocabularyWritingPage.tsx';

vi.mock('@/entities/hanzi/ui/WritingCell.tsx', () => ({
  default: () => <div className="writer-host" />,
}));
vi.mock('@/entities/hanzi/model/useCharData.ts', () => ({
  useCharData: () => ({ status: 'ready', retry: () => {} }),
}));

const word = HSK1_LEVEL.words[0]!.w;

function renderWord(entry: string) {
  const router = createMemoryRouter(
    [
      { path: '/vocabulary/write/:word', element: <VocabularyWritingPage /> },
      { path: '/vocabulary', element: <p>vocabulary</p> },
    ],
    { initialEntries: [entry] },
  );
  return { router, ...render(<RouterProvider router={router} />) };
}

afterEach(cleanup);

it('opens a word and sends an unknown one back to the list', () => {
  renderWord(`/vocabulary/write/${encodeURIComponent(word)}`);
  expect(screen.getByRole('heading', { name: t.quizWriteWord })).toBeTruthy();
  expect(
    screen.getByRole('link', { name: t.vocabulary }).getAttribute('href'),
  ).toBe('/vocabulary');
  cleanup();
  const gone = renderWord('/vocabulary/write/not-a-word');
  expect(gone.router.state.location.pathname).toBe('/vocabulary');
});
