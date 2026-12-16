// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';
import { HSK1_LEVEL, HSK_MAX } from '@/entities/hanzi/model/hsk.ts';
import { DAILY_GOAL, dayKey } from '@/entities/practice/model/daily.ts';
import { _seedProgress } from '@/entities/practice/model/progressStore.ts';
import LevelPage from '@/pages/hsk-level/ui/LevelPage.tsx';
import { t } from '@/shared/i18n/en.ts';
import { stubDialog, stubRect } from '@/shared/lib/test/dom.ts';
import { renderRoute } from '@/shared/lib/test/router.tsx';

function renderLevel(entry: string) {
  return renderRoute(
    [
      { path: '/hsk/:level', element: <LevelPage /> },
      { path: '/', element: <h1>home</h1> },
      { path: '/write/:level', element: <h1>copybook</h1> },
    ],
    entry,
  );
}

// The selection tray's counter, e.g. "2 / 12".
const expectSelected = (n: number) =>
  expect(screen.getByText(t.selected(n, HSK_MAX))).toBeTruthy();

beforeEach(() => {
  stubDialog();
});

it('sends an unknown level home', () => {
  renderLevel('/hsk/9');
  expect(screen.getByRole('heading', { name: 'home' })).toBeTruthy();
});

it('opens topics for an unknown tab and switches to lessons', () => {
  const topic = HSK1_LEVEL.lessons[0]!;
  renderLevel('/hsk/1?tab=nope');
  expect(screen.getByRole('heading', { name: t.levelTitle('1') })).toBeTruthy();
  expect(
    screen
      .getByRole('link', { name: new RegExp(topic.title) })
      .classList.contains('level-card--next'),
  ).toBe(true);

  fireEvent.click(screen.getByRole('button', { name: t.tabLessons }));
  expect(screen.getByText(/第一课/)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: t.tabTopics }));
  expect(
    screen.getByRole('link', { name: new RegExp(topic.title) }),
  ).toBeTruthy();
});

it('shows the daily goal on the journey and opens a step', () => {
  _seedProgress({ daily: { day: dayKey(Date.now()), xp: 30, streak: 2 } });
  renderLevel('/hsk/1?tab=journey');
  expect(
    screen.getByText(t.journey.xpShort(DAILY_GOAL, DAILY_GOAL)),
  ).toBeTruthy();
  expect(document.querySelector('.journey-xp.met')).toBeTruthy();
  expect(
    screen.getAllByRole('link', { name: t.journey.continue }).length,
  ).toBeGreaterThan(0);

  const step = document.querySelector<HTMLButtonElement>(
    '.journey-step[aria-current="step"]',
  )!;
  const opened = step.getAttribute('aria-expanded');
  fireEvent.click(step);
  expect(step.getAttribute('aria-expanded')).not.toBe(opened);
  fireEvent.click(step);
  expect(step.getAttribute('aria-expanded')).toBe(opened);
});

it('searches characters and adds the ones found', () => {
  const { container } = renderLevel('/hsk/1?tab=chars');
  expect(screen.getByText(t.hintChars(HSK_MAX))).toBeTruthy();
  const input = screen.getByPlaceholderText(t.search);

  fireEvent.change(input, { target: { value: 'zzzz' } });
  expect(screen.getByText(t.nothingFound)).toBeTruthy();

  fireEvent.change(input, { target: { value: '' } });
  const known = container.querySelector('.hsk-c')?.textContent ?? '';
  fireEvent.change(input, { target: { value: `${known}龘` } });
  expect(screen.getByText(t.notInLevel('龘', '1'))).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: t.addAll(1) }));
  expect(screen.getByRole('button', { name: t.remove(known) })).toBeTruthy();
  expectSelected(1);
  fireEvent.click(screen.getByRole('button', { name: t.remove(known) }));
  expectSelected(0);
});

it('adds pasted characters to the selection', () => {
  const { container } = renderLevel('/hsk/1?tab=chars');
  const known = container.querySelector('.hsk-c')?.textContent ?? '';
  fireEvent.paste(screen.getByPlaceholderText(t.search), {
    clipboardData: { getData: () => known },
  });
  expect(screen.getByRole('button', { name: t.remove(known) })).toBeTruthy();
  expectSelected(1);
});

it('toggles, removes and clears selected characters, then writes them', () => {
  const { container, router } = renderLevel('/hsk/1?tab=chars');
  const card = container.querySelector<HTMLButtonElement>('.hsk-card')!;
  fireEvent.click(card);
  expectSelected(1);
  fireEvent.click(card);
  expectSelected(0);

  fireEvent.click(card);
  fireEvent.click(screen.getByRole('button', { name: t.removeLast }));
  expectSelected(0);

  fireEvent.click(card);
  fireEvent.click(screen.getByRole('button', { name: t.clear }));
  expectSelected(0);

  fireEvent.click(card);
  fireEvent.click(screen.getByRole('button', { name: t.write }));
  expect(router.state.location.pathname).toBe('/write/1');
});

it('opens the print dialog for a preset and for the selection', async () => {
  const { container } = renderLevel('/hsk/1?tab=chars');
  fireEvent.click(screen.getByRole('button', { name: t.presetPrint }));
  expect(screen.getByRole('dialog', { name: t.printTitle })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: t.close }));
  expect(screen.queryByRole('dialog', { name: t.printTitle })).toBeNull();

  fireEvent.click(container.querySelector<HTMLButtonElement>('.hsk-card')!);
  fireEvent.click(screen.getByRole('button', { name: t.print }));
  const dialog = screen.getByRole('dialog', { name: t.printTitle });
  fireEvent.click(within(dialog).getByRole('button', { name: '田' }));
  fireEvent.click(within(dialog).getByRole('button', { name: '6' }));
  fireEvent.click(within(dialog).getByRole('button', { name: t.printGo }));
  await waitFor(() => {
    expect(
      within(dialog).queryByRole('alert') ??
        within(dialog).queryByRole('status'),
    ).toBeTruthy();
  });
  // A click on the dialog's own box (its padding) keeps it; one on the backdrop closes it.
  stubRect(dialog, 100, 300);
  fireEvent.click(dialog, { clientX: 0, clientY: 150 });
  expect(screen.getByRole('dialog', { name: t.printTitle })).toBeTruthy();
  fireEvent.click(dialog, { clientX: 0, clientY: 50 });
  expect(screen.queryByRole('dialog', { name: t.printTitle })).toBeNull();
});

it('hides printing when the tab is opened to write', () => {
  renderLevel('/hsk/1?tab=chars&mode=write');
  expect(screen.getByText(t.hintWritingChars(HSK_MAX))).toBeTruthy();
  expect(screen.queryByRole('button', { name: t.presetPrint })).toBeNull();
  expect(screen.queryByRole('button', { name: t.print })).toBeNull();
});

it('starts free writing with a fresh selection for this level', () => {
  localStorage.setItem('hanzi:hskWritingSelection:1', JSON.stringify(['人']));
  const { router } = renderLevel('/hsk/1?tab=lessons');
  fireEvent.click(screen.getByRole('link', { name: t.freeWrite }));
  expect(router.state.location.search).toBe('?tab=chars&mode=write');
  expect(screen.getByText(t.hintWritingChars(HSK_MAX))).toBeTruthy();
  expectSelected(0);
  expect(localStorage.getItem('hanzi:hskWritingSelection:1')).toBe('[]');
});

it('keeps the previous print selection when opening Print PDF', () => {
  localStorage.setItem('hanzi:hskSelection', JSON.stringify(['人']));
  const { router } = renderLevel('/hsk/1');
  fireEvent.click(screen.getByRole('link', { name: t.printPdf }));
  expect(router.state.location.search).toBe('?tab=chars');
  expectSelected(1);
  expect(screen.getByRole('button', { name: t.remove('人') })).toBeTruthy();
});
