// @vitest-environment jsdom
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { HSK1_LEVEL } from '@/entities/hanzi/model/hsk.ts';
import { t } from '@/shared/i18n/en.ts';
import VocabularyWritingPage from '@/pages/vocabulary-writing/ui/VocabularyWritingPage.tsx';
import { renderRoute } from '@/shared/lib/test/router.tsx';
import type { InitialEntry } from 'react-router';

vi.mock('@/entities/hanzi/ui/WritingCell.tsx', () => ({
  default: () => <div className="writer-host" />,
}));
vi.mock('@/entities/hanzi/model/useCharData.ts', () => ({
  useCharData: () => ({ status: 'ready', retry: () => {} }),
}));

const word = HSK1_LEVEL.words[0]!.w;

function renderWord(entry: InitialEntry) {
  return renderRoute(
    [
      { path: '/vocabulary/write/:word', element: <VocabularyWritingPage /> },
      { path: '/vocabulary', element: <p>vocabulary</p> },
    ],
    entry,
  );
}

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

it('returns to the place in the list it was opened from', () => {
  const search = '?q=ni&writing=unwritten';
  const { router } = renderWord({
    pathname: `/vocabulary/write/${encodeURIComponent(word)}`,
    state: { search, shown: 80 },
  });
  fireEvent.click(screen.getByRole('link', { name: t.vocabulary }));
  expect(router.state.location).toMatchObject({
    pathname: '/vocabulary',
    search,
    state: { shown: 80, word },
  });
});
