// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { _resetCharDataCache } from '@/entities/hanzi/api/charData.ts';
import { useCharData } from '@/entities/hanzi/model/useCharData.ts';
import { charPack } from '@/entities/hanzi/lib/charPack.ts';

const DATA = { strokes: ['M0 0'], medians: [[[0, 0]]] };
// The pack at `url`, holding whichever of the test characters belong to it.
const ok = (url = '') => ({
  ok: true,
  status: 200,
  headers: new Headers({ 'content-type': 'application/json' }),
  json: () =>
    Promise.resolve(
      Object.fromEntries(
        ['人', '大', '小']
          .filter((c) => url.endsWith(charPack(c)))
          .map((c) => [c, DATA]),
      ),
    ),
});

describe('useCharData', () => {
  let fetchMock: ReturnType<typeof vi.fn>;
  beforeEach(() => {
    _resetCharDataCache();
    fetchMock = vi.fn((url: string) => Promise.resolve(ok(url)));
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('goes from loading to ready', async () => {
    const { result } = renderHook(() => useCharData('人'));
    expect(result.current.status).toBe('loading');
    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(result.current.data).toEqual(DATA);
  });

  it('reports an error and recovers after retry()', async () => {
    fetchMock.mockRejectedValue(new TypeError('offline'));
    const { result } = renderHook(() => useCharData('人'));
    await waitFor(() => expect(result.current.status).toBe('error'));

    fetchMock.mockReset(); // back to the working fetch
    act(() => result.current.retry());
    expect(result.current.status).toBe('loading');
    await waitFor(() => expect(result.current.status).toBe('ready'));
  });

  it('prefetches the given neighbors once the character is loaded', async () => {
    const { result } = renderHook(() => useCharData('人', ['大', '小']));
    await waitFor(() => expect(result.current.status).toBe('ready'));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
    const urls = fetchMock.mock.calls.map(([url]) => String(url));
    expect(urls.some((u) => u.endsWith(charPack('大')))).toBe(true);
    expect(urls.some((u) => u.endsWith(charPack('小')))).toBe(true);
  });

  it('prefetches nothing without neighbors', async () => {
    const { result } = renderHook(() => useCharData('人'));
    await waitFor(() => expect(result.current.status).toBe('ready'));
    await new Promise((r) => setTimeout(r, 0));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
