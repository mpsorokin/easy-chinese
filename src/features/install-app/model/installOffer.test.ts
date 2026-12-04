import { describe, expect, it, vi } from 'vitest';
import { keepStorageWhenInstalled } from '@/features/install-app/model/installOffer.ts';

// A window as far as keepStorageWhenInstalled looks at it.
const fakeWindow = (standalone: boolean, persist?: () => Promise<boolean>) =>
  ({
    matchMedia: () => ({ matches: standalone }),
    navigator: { storage: persist ? { persist } : undefined },
  }) as unknown as Window;

describe('keepStorageWhenInstalled', () => {
  it('asks to keep storage in the installed app', () => {
    const persist = vi.fn(() => Promise.resolve(true));
    keepStorageWhenInstalled(fakeWindow(true, persist));
    expect(persist).toHaveBeenCalledTimes(1);
  });

  it('does not ask in a browser tab', () => {
    const persist = vi.fn(() => Promise.resolve(true));
    keepStorageWhenInstalled(fakeWindow(false, persist));
    expect(persist).not.toHaveBeenCalled();
  });

  it('copes without the Storage API or with a refusal', () => {
    expect(() => keepStorageWhenInstalled(fakeWindow(true))).not.toThrow();
    const refuse = vi.fn(() => Promise.reject(new Error('denied')));
    expect(() =>
      keepStorageWhenInstalled(fakeWindow(true, refuse)),
    ).not.toThrow();
  });
});
