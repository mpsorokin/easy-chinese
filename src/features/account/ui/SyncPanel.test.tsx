// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { SyncPanel } from '@/features/account/index.ts';
import { t } from '@/shared/i18n/en.ts';
import { formatDateTime } from '@/shared/lib/index.ts';

const reply = vi.hoisted(() => ({ status: 200 }));
vi.mock('@/shared/api/index.ts', () => ({
  loadSupabase: () =>
    Promise.resolve({
      auth: {
        getSession: () =>
          Promise.resolve({ data: { session: { user: { id: 'me' } } } }),
      },
      rpc: () => ({
        abortSignal: () =>
          Promise.resolve({
            data: { accepted: {}, docs: [] },
            error: reply.status === 200 ? null : {},
            status: reply.status,
          }),
      }),
    }),
}));

it('shows when this device last synced, and keeps it after a failure', async () => {
  render(<SyncPanel account="me" />);
  expect(screen.getByText(t.sync.never)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: t.sync.now }));
  expect(screen.getByRole('button', { name: t.sync.running })).toBeTruthy();
  expect(await screen.findByText(t.sync.results.ok)).toBeTruthy();
  const { lastSyncAt } = JSON.parse(localStorage.getItem('hanzi:sync')!) as {
    lastSyncAt: number;
  };
  expect(screen.getByText(formatDateTime(lastSyncAt))).toBeTruthy();

  reply.status = 0;
  fireEvent.click(screen.getByRole('button', { name: t.sync.now }));
  expect(await screen.findByText(t.sync.results.offline)).toBeTruthy();
  expect(screen.getByText(formatDateTime(lastSyncAt))).toBeTruthy();
});

it('does not show the time of another account', () => {
  localStorage.setItem(
    'hanzi:sync',
    JSON.stringify({ owner: 'other', docs: {}, lastSyncAt: 5 }),
  );
  render(<SyncPanel account="me" />);
  expect(screen.getByText(t.sync.never)).toBeTruthy();
});
