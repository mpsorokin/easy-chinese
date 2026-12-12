// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { _resetProgressCache } from '@/entities/practice/model/progressStore.ts';
import { vocabulary } from '@/entities/vocabulary/model/vocabulary.ts';
import { _resetWordWritingStore } from '@/entities/word-writing/model/wordWritingStore.ts';
import VocabularyPage from '@/pages/vocabulary/ui/VocabularyPage.tsx';
import { t } from '@/shared/i18n/en.ts';

const HAN = /\p{Script=Han}/u;

const page = () =>
  render(
    <MemoryRouter>
      <VocabularyPage />
    </MemoryRouter>,
  );

beforeEach(() => {
  localStorage.clear();
  _resetProgressCache();
  _resetWordWritingStore();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('plays each word', () => {
  const speak = vi.fn<(u: { text: string }) => void>();
  vi.stubGlobal('speechSynthesis', {
    speak,
    cancel: vi.fn(),
    getVoices: () => [],
  });
  vi.stubGlobal(
    'SpeechSynthesisUtterance',
    class {
      lang = '';
      rate = 1;
      constructor(public text: string) {}
    },
  );
  page();
  const w = vocabulary[0]!.w;
  fireEvent.click(screen.getByRole('button', { name: t.listenCharacter(w) }));
  expect(speak).toHaveBeenCalledOnce();
  expect(speak.mock.calls[0]![0].text).toBe(w);
});

it('shows no play buttons without speech synthesis', () => {
  page();
  expect(
    screen.queryByRole('button', {
      name: t.listenCharacter(vocabulary[0]!.w),
    }),
  ).toBeNull();
});

it('lists every word and returns from an empty status', () => {
  page();
  expect(screen.getByRole('heading', { name: t.vocabulary })).toBeTruthy();
  expect(
    screen.getByText(t.vocabularyResultCount(vocabulary.length, false)),
  ).toBeTruthy();
  fireEvent.click(
    screen.getByRole('button', { name: new RegExp(t.wordStatus.known) }),
  );
  expect(
    screen.getByRole('heading', { name: t.vocabularyEmptyStatus.known }),
  ).toBeTruthy();
  expect(screen.getByText(t.vocabularyEmptyHint.known)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: t.vocabularyBrowseAll }));
  expect(
    screen.getByText(t.vocabularyResultCount(vocabulary.length, false)),
  ).toBeTruthy();
});

it('clears a search that matches nothing', () => {
  page();
  fireEvent.change(
    screen.getByRole('searchbox', { name: t.vocabularySearch }),
    {
      target: { value: 'zzzz-not-a-word' },
    },
  );
  expect(screen.getByText(t.vocabularySearchHint)).toBeTruthy();
  expect(screen.getByText(t.vocabularyResultCount(0, true))).toBeTruthy();
  fireEvent.click(
    screen.getByRole('button', { name: t.vocabularyClearSearch }),
  );
  expect(screen.getByRole<HTMLInputElement>('searchbox').value).toBe('');
});

it('points a narrow search at the status that holds the match', () => {
  const known = vocabulary.find(
    (entry) =>
      [...entry.w].length > 1 &&
      vocabulary.filter((other) => other.w.includes(entry.w)).length === 1,
  )!;
  localStorage.setItem(
    'hanzi:vocabulary',
    JSON.stringify({ [known.w]: 'known' }),
  );
  page();
  fireEvent.click(
    screen.getByRole('button', { name: new RegExp(t.wordStatus.new) }),
  );
  fireEvent.change(screen.getByRole('searchbox'), {
    target: { value: known.w },
  });
  expect(screen.getByText(t.vocabularySearchOtherFilters)).toBeTruthy();
  fireEvent.click(
    screen.getByRole('button', { name: t.vocabularyShowResults }),
  );
  expect(screen.getByText(known.en)).toBeTruthy();
});

it('starts on Learning when a word is already there', () => {
  const word = vocabulary[0]!;
  localStorage.setItem(
    'hanzi:vocabulary',
    JSON.stringify({ [word.w]: 'learning' }),
  );
  page();
  expect(
    screen
      .getByRole('button', { name: new RegExp(t.wordStatus.learning) })
      .getAttribute('aria-pressed'),
  ).toBe('true');
  expect(screen.getByText(word.en)).toBeTruthy();
});

it('resets the writing filter when it hides every match', () => {
  page();
  fireEvent.click(
    screen.getByRole('button', { name: t.vocabularyPractice.written }),
  );
  expect(screen.getByText(t.vocabularyPracticeEmptyHint)).toBeTruthy();
  fireEvent.click(
    screen.getByRole('button', { name: t.vocabularyPracticeReset }),
  );
  expect(
    screen.getByText(t.vocabularyResultCount(vocabulary.length, false)),
  ).toBeTruthy();
});

it('keeps a written word and moves focus when its status leaves the filter', () => {
  const word = vocabulary.find((entry) =>
    [...entry.w].some((c) => HAN.test(c)),
  )!;
  const chars = Object.fromEntries(
    [...word.w]
      .filter((c) => HAN.test(c))
      .map((c) => [c, { best: 2, attempts: 1, mistakes: 0, lastAt: 1 }]),
  );
  localStorage.setItem(
    'hanzi:progress',
    JSON.stringify({
      version: 2,
      chars,
      lessons: {},
      srs: { [word.w]: { box: 2, due: 1 } },
    }),
  );
  localStorage.setItem(
    'hanzi:vocabulary',
    JSON.stringify({ [word.w]: 'known' }),
  );
  page();
  fireEvent.click(
    screen.getByRole('button', { name: t.vocabularyPractice.written }),
  );
  expect(screen.getByText(word.en)).toBeTruthy();
  expect(screen.getByLabelText(t.wordMemory(2, 5))).toBeTruthy();

  fireEvent.click(
    screen.getByRole('button', { name: new RegExp(t.wordStatus.known) }),
  );
  fireEvent.change(
    screen.getByRole('combobox', { name: t.wordStatusLabel(word.w) }),
    {
      target: { value: 'learning' },
    },
  );
  expect(
    screen.getByRole('heading', { name: t.vocabularyEmptyStatus.known }),
  ).toBeTruthy();
});
