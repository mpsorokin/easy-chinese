// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { signIn, signOut, useAccount } from '@/features/account/index.ts';
import { loadSupabase, SESSION_KEY } from '@/shared/api/index.ts';

const auth = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  signOut: vi.fn(),
}));
vi.mock('@/shared/api/index.ts', () => ({
  hasAccounts: true,
  SESSION_KEY: 'test-session',
  loadSupabase: vi.fn(() => Promise.resolve({ auth })),
}));

afterEach(() => vi.clearAllMocks());

const session = JSON.stringify({
  access_token: 'token',
  user: {
    id: 'u1',
    email: 'a@example.com',
    created_at: '2026-12-22T09:00:00Z',
  },
});

it('follows signing in and out, without loading the SDK to read the account', async () => {
  const { result } = renderHook(() => useAccount());
  expect(result.current).toBeUndefined();
  expect(loadSupabase).not.toHaveBeenCalled();

  auth.signInWithPassword.mockImplementation(() => {
    localStorage.setItem(SESSION_KEY, session);
    return Promise.resolve({ error: null });
  });
  await act(async () => {
    expect(await signIn('a@example.com', 'secret')).toBe('ok');
  });
  expect(result.current).toEqual({
    id: 'u1',
    email: 'a@example.com',
    createdAt: Date.parse('2026-12-22T09:00:00Z'),
  });

  auth.signOut.mockResolvedValue({ error: null });
  await act(() => signOut());
  expect(auth.signOut).toHaveBeenCalledWith({ scope: 'local' });
  expect(result.current).toBeUndefined();
});

it('signs out without a connection and leaves the progress alone', async () => {
  localStorage.setItem(SESSION_KEY, session);
  localStorage.setItem('hanzi:progress', '{}');
  vi.mocked(loadSupabase).mockRejectedValueOnce(new Error('offline'));
  await signOut();
  expect(localStorage.getItem(SESSION_KEY)).toBeNull();
  expect(localStorage.getItem('hanzi:progress')).toBe('{}');
});

it('treats a damaged session as a guest', () => {
  for (const raw of ['{', 'null', '{"user":{"id":1}}']) {
    localStorage.setItem(SESSION_KEY, raw);
    expect(renderHook(() => useAccount()).result.current).toBeUndefined();
  }
});

it('tells the reasons of a failed sign-in apart', async () => {
  for (const [error, result] of [
    [{ code: 'invalid_credentials', status: 400 }, 'credentials'],
    [{ code: 'over_request_rate_limit', status: 429 }, 'limit'],
    [{ status: 0 }, 'offline'],
    [{ status: 540 }, 'offline'],
    [{ code: 'email_not_confirmed', status: 400 }, 'other'],
  ] as const) {
    auth.signInWithPassword.mockResolvedValue({ error });
    expect(await signIn('a@example.com', 'wrong')).toBe(result);
  }
  vi.mocked(loadSupabase).mockRejectedValueOnce(new Error('no network'));
  expect(await signIn('a@example.com', 'secret')).toBe('offline');
});
