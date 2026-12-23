// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { _seedProgress, updateProgress } from '@/entities/practice/index.ts';
import { wordStatusesValue } from '@/entities/vocabulary/index.ts';
import { startAutoWordStatuses } from '@/app/autoWordStatuses.ts';

let stop = () => {};
afterEach(() => stop());

it('catches up at the start and follows every change of progress', async () => {
  _seedProgress({ srs: { 朋友: { box: 0, due: 5 } } });
  stop = startAutoWordStatuses();
  await vi.waitFor(
    () => expect(wordStatusesValue.get()).toEqual({ 朋友: 'learning' }),
    { timeout: 10_000 },
  );
  updateProgress((p) => ({
    ...p,
    srs: { ...p.srs, 老师: { box: 1, due: 5 } },
  }));
  await vi.waitFor(
    () =>
      expect(wordStatusesValue.get()).toEqual({
        朋友: 'learning',
        老师: 'learning',
      }),
    { timeout: 10_000 },
  );
}, 20_000);
