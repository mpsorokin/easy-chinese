// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { _resetProgressCache } from '@/entities/practice/index.ts';
import { t } from '@/shared/i18n/en.ts';
import { stubDialog } from '@/shared/lib/testDom.ts';
import ClassJourneyPage from './ClassJourneyPage.tsx';

const print = vi.fn();
vi.mock('@/pages/my-classes/lib/resultsPdf.ts', () => ({
  buildResultsPdf: (...args: unknown[]) => {
    print(...args);
    return Promise.resolve({ bytes: new Uint8Array([1]), pages: 3 });
  },
  resultsFileName: () => 'results',
}));
vi.mock('@/shared/pdf/savePdf.ts', () => ({ savePdf: vi.fn() }));

beforeEach(() => {
  localStorage.clear();
  _resetProgressCache();
  stubDialog();
  print.mockClear();
});
afterEach(cleanup);

const renderPage = () =>
  render(
    <RouterProvider
      router={createMemoryRouter(
        [{ path: '/my-classes/journey', element: <ClassJourneyPage /> }],
        { initialEntries: ['/my-classes/journey'] },
      )}
    />,
  );

it('puts Print results in every lesson, under its last exercise', () => {
  renderPage();
  const lessons = [...document.querySelectorAll('.cj-lesson')];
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

it('asks before printing a lesson and prints only it on Yes', async () => {
  renderPage();
  const button = screen.getByRole('button', {
    name: `${t.results.print} · ${t.lessonN(2)}`,
  });

  fireEvent.click(button);
  const dialog = screen.getByRole('dialog');
  expect(dialog.textContent).toContain(t.results.question);
  expect(dialog.textContent).toContain(t.results.hint(2));
  fireEvent.click(screen.getByRole('button', { name: t.results.cancel }));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(print).not.toHaveBeenCalled();

  fireEvent.click(button);
  fireEvent.click(screen.getByRole('button', { name: t.results.yes }));
  expect(await screen.findByRole('status')).toBeTruthy();
  expect(print).toHaveBeenCalledOnce();
  const [report] = print.mock.calls[0] as [{ id: number }];
  expect(report.id).toBe(2);
  expect(screen.getByRole('status').textContent).toContain(t.printDone(3));
});
