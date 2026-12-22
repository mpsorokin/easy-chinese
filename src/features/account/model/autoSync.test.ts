// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  announceFinished,
  saveAttempt,
  savePractice,
  saveQuizAnswer,
} from '@/entities/practice/index.ts';
import { setWordStatus } from '@/entities/vocabulary/index.ts';
import {
  CHECK_EVERY_MS,
  ITEM_DELAY_MS,
  ITEM_MAX_WAIT_MS,
  RETRY_MS,
  ROUND_DELAY_MS,
  startAutoSync,
} from '@/features/account/model/autoSync.ts';

const api = vi.hoisted(() => ({
  loads: 0,
  calls: [] as string[][], // the documents of each call
  status: 200,
}));
vi.mock('@/shared/api/index.ts', () => ({
  hasAccounts: true,
  SESSION_KEY: 'session',
  loadSupabase: () => {
    api.loads++;
    return Promise.resolve({
      auth: {
        getSession: () =>
          Promise.resolve({ data: { session: { user: { id: 'me' } } } }),
      },
      rpc: (_: string, args: { changes: { doc: string; base: number }[] }) => ({
        abortSignal: () => {
          api.calls.push(args.changes.map(({ doc }) => doc));
          const accepted = Object.fromEntries(
            args.changes.map(({ doc, base }) => [doc, base + 1]),
          );
          return Promise.resolve({
            data: { accepted, docs: [] },
            error: api.status === 200 ? null : {},
            status: api.status,
          });
        },
      }),
    });
  },
}));

const logIn = () => {
  localStorage.setItem(
    'session',
    JSON.stringify({ user: { id: 'me', email: 'a@example.com' } }),
  );
  window.dispatchEvent(new StorageEvent('storage', { key: 'session' }));
};
const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms);
const show = (state: 'visible' | 'hidden') => {
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state);
  document.dispatchEvent(new Event('visibilitychange'));
};
const finishRound = () => {
  savePractice('story', 'my-day:zh-en:1', 4);
  announceFinished('round');
};
const answer = () =>
  saveQuizAnswer(
    {
      kind: 'choice',
      prompt: '你',
      options: ['a', 'b'],
      answer: 0,
      reveal: '你',
      item: '你',
    },
    undefined,
    'right',
    true,
  );

let stop = () => {};
beforeEach(() => {
  vi.useFakeTimers();
  api.loads = 0;
  api.calls = [];
  api.status = 200;
});
afterEach(() => {
  stop();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

// Logged in, with the sync of the start already done.
async function started() {
  logIn();
  stop = startAutoSync();
  await wait(ROUND_DELAY_MS);
  expect(api.calls).toEqual([[]]);
  api.calls = [];
}

it('does nothing for a guest, and syncs as soon as they log in', async () => {
  stop = startAutoSync();
  finishRound();
  show('hidden');
  await wait(CHECK_EVERY_MS);
  expect(api.loads).toBe(0);
  logIn();
  await wait(0);
  expect(api.calls).toEqual([['story:my-day']]);
});

it('sends a finished round once, and no single answers', async () => {
  await started();
  answer();
  await wait(CHECK_EVERY_MS);
  expect(api.calls).toEqual([]);
  finishRound();
  await wait(ROUND_DELAY_MS);
  expect(api.calls).toEqual([['story:my-day', 'hsk', 'activity']]);
  await wait(CHECK_EVERY_MS);
  expect(api.calls).toHaveLength(1);
});

it('gathers characters and words, but not for longer than two minutes', async () => {
  await started();
  setWordStatus('电脑', 'known');
  await wait(ITEM_DELAY_MS - 1);
  expect(api.calls).toEqual([]);
  await wait(1);
  expect(api.calls).toEqual([['words']]);

  api.calls = [];
  for (let ms = 0; ms < ITEM_MAX_WAIT_MS; ms += 10_000) {
    saveAttempt({
      char: '你',
      mode: 'copybook',
      grade: 3,
      mistakes: 0,
      at: Date.now(),
    });
    expect(api.calls).toEqual([]);
    await wait(10_000);
  }
  expect(api.calls).toHaveLength(1);
});

it('sends what is left when the app is hidden', async () => {
  await started();
  answer();
  show('hidden');
  await wait(0);
  expect(api.calls).toEqual([['hsk', 'activity']]);
  show('hidden');
  await wait(0);
  expect(api.calls).toHaveLength(1);
});

it('sends nothing offline, and what is left once back online', async () => {
  await started();
  const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
  const { loads } = api;
  finishRound();
  await wait(ROUND_DELAY_MS);
  show('hidden');
  await wait(0);
  expect(api.loads).toBe(loads);
  online.mockReturnValue(true);
  window.dispatchEvent(new Event('online'));
  await wait(0);
  expect(api.calls).toEqual([['story:my-day']]);
});

it('looks for changes of other devices at most every five minutes', async () => {
  await started();
  show('visible');
  await wait(0);
  expect(api.calls).toEqual([]);
  await wait(CHECK_EVERY_MS);
  show('visible');
  await wait(0);
  expect(api.calls).toEqual([[]]);
});

it('tries again after a failure, then waits for the next event', async () => {
  await started();
  api.status = 0;
  finishRound();
  await wait(ROUND_DELAY_MS);
  for (const ms of RETRY_MS) await wait(ms);
  expect(api.calls).toHaveLength(1 + RETRY_MS.length);
  await wait(60 * 60_000);
  expect(api.calls).toHaveLength(1 + RETRY_MS.length);
  api.status = 200;
  window.dispatchEvent(new Event('online'));
  await wait(0);
  api.calls = [];
  show('hidden');
  await wait(0);
  expect(api.calls).toEqual([]); // everything got through
});
