import { useSyncExternalStore } from 'react';
import { storageWritten } from '@/shared/lib/index.ts';

// What browsers let one site keep in localStorage, names of the keys included (measured in
// Chromium, Firefox and WebKit).
export const STORAGE_LIMIT = 5 * 1024 * 1024;

// Chromium and Firefox count characters. WebKit (Safari, and every browser of an iPhone)
// counts bytes: 2 for each character of a text with at least one outside Latin-1, such as
// any Chinese one, and 1 for each character of the others.
const countsBytes = () => navigator.vendor.startsWith('Apple');
const WIDE = /[\u0100-\uffff]/;

// How much of STORAGE_LIMIT is taken. Every key counts, not only the app's own: the limit is
// for the whole site. 0 when storage is blocked.
export function storageUsed(): number {
  const bytes = countsBytes();
  const size = (text: string) =>
    bytes && WIDE.test(text) ? 2 * text.length : text.length;
  let used = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i) ?? '';
      used += size(key) + size(localStorage.getItem(key) ?? '');
    }
  } catch {
    return 0;
  }
  return used;
}

function subscribe(onChange: () => void) {
  const stop = storageWritten.subscribe(onChange);
  window.addEventListener('storage', onChange);
  return () => {
    stop();
    window.removeEventListener('storage', onChange);
  };
}

// The same, kept up to date with every write of this tab and of the others.
export const useStorageUsed = (): number =>
  useSyncExternalStore(subscribe, storageUsed);
