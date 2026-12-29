// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { vocabulary } from '@/entities/vocabulary/model/vocabulary.ts';
import { _resetWordWritingStore } from '@/entities/word-writing/model/wordWritingStore.ts';
import VocabularyPage from '@/pages/vocabulary/ui/VocabularyPage.tsx';
import { t } from '@/shared/i18n/en.ts';
import { renderRoute } from '@/shared/lib/test/router.tsx';

const HAN = /\p{Script=Han}/u;

const page = () =>
  render(
    <MemoryRouter>
      <VocabularyPage />
    </MemoryRouter>,
  );

const scrollIntoView = vi.fn();

beforeEach(() => {
  _resetWordWritingStore();
  scrollIntoView.mockClear();
  Element.prototype.scrollIntoView = scrollIntoView;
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

it('adds words to the list in portions and goes on from the first new one', () => {
  page();
  const rows = () => document.querySelectorAll('.vocabulary-list > li');
  expect(rows()).toHaveLength(40);
  fireEvent.click(
    screen.getByRole('button', { name: t.vocabularyShowMore(40) }),
  );
  expect(rows()).toHaveLength(80);
  expect(document.activeElement).toBe(rows()[40]!.querySelector('a'));
  expect(scrollIntoView.mock.contexts[0]).toBe(rows()[40]);
  // The search looks through every word, and another one starts from the first words again.
  const last = vocabulary.at(-1)!;
  const search = screen.getByRole('searchbox');
  fireEvent.change(search, { target: { value: last.w } });
  expect(document.getElementById(`word-${last.w}`)).toBeTruthy();
  fireEvent.change(search, { target: { value: '' } });
  expect(rows()).toHaveLength(40);
});

const listRoutes = [
  { path: '/vocabulary', element: <VocabularyPage /> },
  { path: '/vocabulary/write/:word', element: <p>writing</p> },
];

it('keeps the place in the list for "Write" and for Back', async () => {
  const { router } = renderRoute(listRoutes, '/vocabulary?writing=unwritten');
  fireEvent.click(
    screen.getByRole('button', { name: t.vocabularyShowMore(40) }),
  );
  const { w } = vocabulary[60]!;
  const writeLink = () =>
    document.getElementById(`word-${w}`)?.querySelector('a');
  fireEvent.click(writeLink()!);
  await screen.findByText('writing');
  const search = '?status=all&writing=unwritten';
  expect(router.state.location.state).toEqual({ search, shown: 80 });

  await router.navigate(-1);
  await waitFor(() => expect(writeLink()).toBeTruthy());
  expect(router.state.location.search).toBe(search);
  expect(document.activeElement).toBe(writeLink());
});

it('tells why the written word left the list', () => {
  const { w } = vocabulary[0]!;
  localStorage.setItem('hanzi:vocabulary', JSON.stringify({ [w]: 'learning' }));
  renderRoute(listRoutes, {
    pathname: '/vocabulary',
    search: `?q=${encodeURIComponent(w)}&status=new`,
    state: { shown: 40, word: w },
  });
  expect(
    screen.getByText(t.vocabularyLeftStatus(w, t.wordStatus.learning)),
  ).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: t.vocabularyShowAll }));
  expect(document.activeElement).toBe(
    document.getElementById(`word-${w}`)!.querySelector('a'),
  );
});

it('a menu link starts the list afresh', async () => {
  const { router } = renderRoute(listRoutes, '/vocabulary?q=zzzz&status=known');
  expect(screen.getByRole<HTMLInputElement>('searchbox').value).toBe('zzzz');
  await router.navigate('/vocabulary');
  await waitFor(() =>
    expect(screen.getByRole<HTMLInputElement>('searchbox').value).toBe(''),
  );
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

it('filters by menus on a phone, and clears both at once', () => {
  const { w } = vocabulary[0]!;
  localStorage.setItem('hanzi:vocabulary', JSON.stringify({ [w]: 'known' }));
  page();
  const menu = (name: string) =>
    screen.getByRole<HTMLSelectElement>('combobox', { name });
  const clear = () =>
    screen.queryByRole('button', { name: t.vocabularyClearFilters });
  expect(clear()).toBeNull();
  expect(menu(t.vocabularyFilter).textContent).toContain(
    t.vocabularyStatusCount(t.wordStatus.known, 1),
  );
  fireEvent.change(menu(t.vocabularyFilter), { target: { value: 'known' } });
  expect(document.querySelectorAll('.vocabulary-list > li')).toHaveLength(1);
  fireEvent.change(menu(t.vocabularyPracticeFilter), {
    target: { value: 'written' },
  });
  expect(screen.getByText(t.vocabularyPracticeEmptyHint)).toBeTruthy();
  fireEvent.click(clear()!);
  expect(menu(t.vocabularyFilter).value).toBe('all');
  expect(menu(t.vocabularyPracticeFilter).value).toBe('any');
  expect(clear()).toBeNull();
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
