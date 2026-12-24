// @vitest-environment jsdom
import { cleanup, fireEvent, render, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, expect, it } from 'vitest';
import { GRAMMAR_UNITS } from '@/entities/grammar/index.ts';
import { t } from '@/shared/i18n/index.ts';
import ReferencePage from '@/pages/grammar/course/ui/ReferencePage.tsx';
import WordsPage from '@/pages/grammar/course/ui/WordsPage.tsx';

afterEach(cleanup);

const HAN = /\p{Script=Han}/u;
const renderPage = (unit: string, page: 'reference' | 'words') =>
  render(
    <MemoryRouter initialEntries={[`/grammar/${unit}/${page}`]}>
      <Routes>
        <Route path="/grammar/:unit/reference" element={<ReferencePage />} />
        <Route path="/grammar/:unit/words" element={<WordsPage />} />
      </Routes>
    </MemoryRouter>,
  ).container;

it.each(
  GRAMMAR_UNITS.flatMap(({ id }) => [
    [id, 'reference'] as const,
    [id, 'words'] as const,
  ]),
)('every Chinese word of %s, %s, opens a card', (unit, page) => {
  const main = renderPage(unit, page).querySelector('main')!;
  const texts = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
  let count = 0;
  while (texts.nextNode()) {
    const { textContent, parentElement } = texts.currentNode;
    if (!HAN.test(textContent!)) continue;
    count++;
    expect
      .soft(parentElement!.closest('.grammar-tap'), textContent!)
      .toBeTruthy();
  }
  expect(count).toBeGreaterThan(0);
});

it('cuts a time into its words and shows the card of the tapped one', () => {
  const container = renderPage('unit-1', 'reference');
  const dialog = container.querySelector('dialog')!;
  dialog.showModal = () => {
    dialog.open = true;
  };
  const line = [...container.querySelectorAll('#clock .grammar-line')].find(
    (el) => el.textContent.includes('刻'),
  ) as HTMLElement;
  const words = within(line).getAllByRole('button');
  expect(
    words.map((word) => word.querySelector('ruby')!.firstChild!.textContent),
  ).toEqual(['我', '八', '点', '一刻', '坐', '地铁']);
  fireEvent.click(words[3]!);
  expect(dialog.open).toBe(true);
  expect(within(dialog).getByRole('heading').textContent).toBe('一刻');
  expect(dialog.textContent).toContain('a quarter of an hour');
});

it.each(['reference', 'words'] as const)(
  'hides the pinyin and the English of %s until their switches are pressed',
  (page) => {
    const container = renderPage('unit-1', page);
    const study = container.querySelector<HTMLElement>('.grammar-study')!;
    const press = (name: string) =>
      fireEvent.click(within(container).getByRole('button', { name }));
    expect(study.dataset).toMatchObject({ pinyin: 'false', english: 'false' });
    press(t.readingPinyin);
    expect(study.dataset).toMatchObject({ pinyin: 'true', english: 'false' });
    press(t.readingEnglish);
    press(t.readingPinyin);
    expect(study.dataset).toMatchObject({ pinyin: 'false', english: 'true' });
  },
);
