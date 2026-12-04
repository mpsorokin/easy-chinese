import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { charPack } from '@/entities/hanzi/lib/charPack.ts';
import {
  _resetCharDataCache,
  charUrl,
  getCachedCharData,
  loadCharData,
} from '@/entities/hanzi/api/charData.ts';

const DATA = { strokes: ['M0 0'], medians: [[[0, 0]]] };
const OTHER = { strokes: ['M1 1'], medians: [[[1, 1]]] };
// 人 (U+4EBA) and 个 (U+4E2A) share a pack.
const PACK = { 人: DATA, 个: OTHER };
const response = (
  body: unknown,
  {
    status = 200,
    type = 'application/json',
  }: { status?: number; type?: string } = {},
) => ({
  ok: status >= 200 && status < 300,
  status,
  headers: new Headers({ 'content-type': type }),
  json: () => Promise.resolve(body),
});

describe('charData', () => {
  let fetchMock: ReturnType<typeof vi.fn>;
  beforeEach(() => {
    _resetCharDataCache();
    fetchMock = vi.fn(() => Promise.resolve(response(PACK)));
    vi.stubGlobal('fetch', fetchMock);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('names packs by code point', () => {
    expect(charPack('人')).toBe('pack-a.json');
    expect(charPack('个')).toBe('pack-a.json');
    expect(charPack('一')).toBe('pack-0.json');
    expect(charUrl('人')).toBe('/hanzi/pack-a.json');
  });

  it('joins GitHub Pages base paths correctly, with or without the trailing slash', () => {
    vi.stubEnv('BASE_URL', '/easy-chinese');
    expect(charUrl('一')).toBe('/easy-chinese/hanzi/pack-0.json');
    vi.stubEnv('BASE_URL', '/easy-chinese/');
    expect(charUrl('一')).toBe('/easy-chinese/hanzi/pack-0.json');
    vi.stubEnv('BASE_URL', '/');
    expect(charUrl('一')).toBe('/hanzi/pack-0.json');
  });

  it('loads data and caches it for sync access', async () => {
    expect(getCachedCharData('人')).toBeUndefined();
    await expect(loadCharData('人')).resolves.toEqual(DATA);
    expect(fetchMock).toHaveBeenCalledWith(
      '/hanzi/pack-a.json',
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
    expect(getCachedCharData('人')).toEqual(DATA);
  });

  it('keeps every character of a loaded pack', async () => {
    await loadCharData('人');
    expect(getCachedCharData('个')).toEqual(OTHER);
    await expect(loadCharData('个')).resolves.toEqual(OTHER);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('rejects a character missing from its pack', async () => {
    await expect(loadCharData('丰')).rejects.toThrow('丰: not found');
  });

  it('shares one request between concurrent and later calls', async () => {
    await Promise.all([loadCharData('人'), loadCharData('人')]);
    await loadCharData('人');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('does not cache failures, so the next call retries', async () => {
    fetchMock.mockResolvedValueOnce(response(null, { status: 404 }));
    await expect(loadCharData('人')).rejects.toThrow('404');
    expect(getCachedCharData('人')).toBeUndefined();

    await expect(loadCharData('人')).resolves.toEqual(DATA);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('rejects an HTML fallback page served for a missing file', async () => {
    fetchMock.mockResolvedValueOnce(response(null, { type: 'text/html' }));
    await expect(loadCharData('人')).rejects.toThrow('not found');
    expect(getCachedCharData('人')).toBeUndefined();
  });

  it('does not cache network errors either', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('offline'));
    await expect(loadCharData('人')).rejects.toThrow('offline');
    await expect(loadCharData('人')).resolves.toEqual(DATA);
  });
});
