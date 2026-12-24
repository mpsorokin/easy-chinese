// @vitest-environment jsdom
import { expect, it, vi } from 'vitest';

const loaded = vi.hoisted(() => ({ units: false }));
vi.mock('@/entities/grammar/model/units.ts', async (original) => {
  loaded.units = true;
  return original();
});

// The sync is part of the first page and needs the texts, so whatever they import is loaded
// with every page of the app.
it('keeps the texts without loading the exercises of every unit', async () => {
  localStorage.setItem(
    'hanzi:grammarDrafts',
    JSON.stringify({ 'unit-1': { text: '我看书。' }, 'unit-99': { text: '' } }),
  );
  const { draftsValue } =
    await import('@/entities/grammar/model/writingStore.ts');
  expect(draftsValue.get()).toEqual({ 'unit-1': { text: '我看书。' } });
  expect(loaded.units).toBe(false);
});
