// @vitest-environment jsdom
import { fireEvent, screen } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { t } from '@/shared/i18n/en.ts';
import { stubDialog } from '@/shared/lib/test/dom.ts';
import {
  _resetProgressCache,
  _seedProgress,
} from '@/entities/practice/model/progressStore.ts';
import ClassJourneyPage from './ClassJourneyPage.tsx';
import { renderRoute } from '@/shared/lib/test/router.tsx';

const print = vi.fn();
vi.mock('@/widgets/class-results/lib/resultsPdf.ts', () => ({
  buildResultsPdf: (...args: unknown[]) => {
    print(...args);
    return Promise.resolve({ bytes: new Uint8Array([1]), pages: 3 });
  },
  resultsFileName: () => 'results',
}));
vi.mock('@/shared/lib/downloadFile.ts', () => ({ downloadFile: vi.fn() }));

beforeEach(() => {
  stubDialog();
  print.mockClear();
});

const renderPage = () =>
  renderRoute(
    [{ path: '/my-classes/journey', element: <ClassJourneyPage /> }],
    '/my-classes/journey',
  );

it('puts Print results in every lesson, under its last exercise', () => {
  renderPage();
  const lessons = [...document.querySelectorAll('.cj-lesson')].filter(
    (region) => !region.querySelector('.boss-cover'),
  );
  expect(lessons.length).toBeGreaterThan(1);
  for (const lesson of lessons) {
    const button = lesson.querySelector('.cj-print');
    const lastStep = [...lesson.querySelectorAll('li')].at(-1);
    expect(button?.textContent).toBe(t.results.print);
    expect(lastStep).toBeTruthy();
    expect(
      lastStep!.compareDocumentPosition(button!) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      button!.compareDocumentPosition(lesson.querySelector('footer')!) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  }
});

it('asks before printing a lesson and prints only the selected lesson', async () => {
  renderPage();
  const button = screen.getByRole('button', {
    name: `${t.results.print} · ${t.lessonN(2)}`,
  });

  fireEvent.click(button);
  const dialog = screen.getByRole('dialog');
  expect(dialog.textContent).toContain(t.results.hint);
  expect(dialog.textContent).toContain(t.lessonN(2));
  fireEvent.click(screen.getByRole('button', { name: t.cancel }));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(print).not.toHaveBeenCalled();

  fireEvent.click(button);
  fireEvent.click(screen.getByRole('button', { name: t.printGo }));
  expect(await screen.findByRole('status')).toBeTruthy();
  expect(print).toHaveBeenCalledOnce();
  const [report] = print.mock.calls[0] as [{ id: number }];
  expect(report.id).toBe(2);
  expect(print.mock.calls[0]![2]).toBe('standard');
  expect(screen.getByRole('status').textContent).toContain(t.printDone(3));
});

it('prints a boss only once it is open and has words', async () => {
  const name = `${t.results.print} · ${t.boss.name(2)}`;
  const { unmount } = renderPage();
  expect(screen.queryByRole('button', { name })).toBeNull();
  unmount();

  const modes = ['zh-en', 'en-zh', 'listen-zh', 'listen-en', 'pronunciation'];
  _seedProgress({
    classPractice: Object.fromEntries(
      [1, 2].flatMap((lesson) =>
        modes.flatMap((mode) =>
          [1, 2, 3, 4].map((part) => [`${lesson}:${mode}:${part}`, 3]),
        ),
      ),
    ),
    mistakes: { 'class:1:你好': { at: 1, doneAt: 2 } },
  });
  renderPage();
  fireEvent.click(screen.getByRole('button', { name }));
  expect(screen.getByRole('dialog').textContent).toContain(t.boss.name(2));
  fireEvent.click(screen.getByRole('button', { name: t.printLaoshi }));
  expect(await screen.findByRole('status')).toBeTruthy();
  expect(print.mock.calls[0]![2]).toBe('laoshi');
  expect(print.mock.calls[0]![0]).toMatchObject({
    id: 'boss-2',
    name: 'Boss 2',
    words: [{ hanzi: '你好' }],
  });
  _resetProgressCache();
});
