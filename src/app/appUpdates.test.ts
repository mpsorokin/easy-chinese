// @vitest-environment jsdom
import { createMemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CHECK_EVERY_MS,
  checkForUpdates,
  loadNextPageInFull,
} from '@/app/appUpdates.ts';

describe('checkForUpdates', () => {
  let visibility: DocumentVisibilityState;
  let online: boolean;
  let stop: () => void;
  const update = vi.fn<ServiceWorkerRegistration['update']>();

  const show = (state: DocumentVisibilityState) => {
    visibility = state;
    document.dispatchEvent(new Event('visibilitychange'));
  };

  beforeEach(() => {
    vi.useFakeTimers();
    visibility = 'visible';
    online = true;
    vi.spyOn(document, 'visibilityState', 'get').mockImplementation(
      () => visibility,
    );
    vi.spyOn(navigator, 'onLine', 'get').mockImplementation(() => online);
    update.mockReset().mockResolvedValue({} as ServiceWorkerRegistration);
    stop = checkForUpdates({ update });
  });
  afterEach(() => {
    stop();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('checks each time the app is shown again, not when it is hidden', () => {
    show('hidden');
    expect(update).not.toHaveBeenCalled();
    show('visible');
    expect(update).toHaveBeenCalledOnce();
  });

  it('checks hourly while the app is open', () => {
    vi.advanceTimersByTime(CHECK_EVERY_MS);
    expect(update).toHaveBeenCalledOnce();
    visibility = 'hidden';
    vi.advanceTimersByTime(CHECK_EVERY_MS);
    expect(update).toHaveBeenCalledOnce();
  });

  it('skips the check offline and handles a failed one', async () => {
    online = false;
    show('visible');
    expect(update).not.toHaveBeenCalled();

    online = true;
    const failed = Promise.reject(new Error('network'));
    const handled = vi.spyOn(failed, 'catch');
    update.mockReturnValueOnce(failed);
    show('visible');
    expect(update).toHaveBeenCalledOnce();
    expect(handled).toHaveBeenCalledOnce();
    await expect(handled.mock.results[0]!.value).resolves.toBeUndefined();
  });

  it('stops checking', () => {
    stop();
    show('visible');
    vi.advanceTimersByTime(CHECK_EVERY_MS);
    expect(update).not.toHaveBeenCalled();
  });
});

describe('loadNextPageInFull', () => {
  const makeRouter = () =>
    createMemoryRouter(
      [
        { path: '/', element: null },
        { path: '/plain', element: null },
        {
          path: '/lazy',
          lazy: () => new Promise(() => {}), // never loads: stays in navigation
        },
      ],
      { initialEntries: ['/'] },
    );

  it('loads the next page in full instead of reloading now', async () => {
    const router = makeRouter();
    const go = vi.fn();
    loadNextPageInFull(router, go);
    expect(go).not.toHaveBeenCalled();

    await router.navigate('/plain?x=1');
    expect(go).toHaveBeenCalledExactlyOnceWith('/plain?x=1');
    await router.navigate('/');
    expect(go).toHaveBeenCalledOnce();
  });

  it('goes as soon as a lazy page starts loading', () => {
    const router = makeRouter();
    const go = vi.fn();
    loadNextPageInFull(router, go);
    void router.navigate('/lazy');
    expect(go).toHaveBeenCalledExactlyOnceWith('/lazy');
  });

  it('can be cancelled', async () => {
    const router = makeRouter();
    const go = vi.fn();
    loadNextPageInFull(router, go)();
    await router.navigate('/plain');
    expect(go).not.toHaveBeenCalled();
  });
});
