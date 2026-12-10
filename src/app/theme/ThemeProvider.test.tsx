// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useTheme } from '@/shared/lib/useTheme.ts';
import ThemeProvider from '@/app/theme/ThemeProvider.tsx';

function Probe() {
  const { resolved, setPreference } = useTheme();
  const [note, setNote] = useState('');
  return (
    <button
      type="button"
      onClick={() => {
        setPreference(resolved === 'dark' ? 'light' : 'dark');
        setNote(resolved);
      }}
    >
      {resolved}
      {note}
    </button>
  );
}

let matches = false;
const listeners = new Set<() => void>();

beforeEach(() => {
  localStorage.clear();
  matches = false;
  listeners.clear();
  document.head.innerHTML = '<meta name="theme-color" content="">';
  window.matchMedia = vi.fn().mockImplementation(() => ({
    get matches() {
      return matches;
    },
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  }));
});
afterEach(cleanup);

it('follows the system scheme, then an explicit choice', () => {
  render(
    <ThemeProvider>
      <Probe />
    </ThemeProvider>,
  );
  expect(document.documentElement.dataset.theme).toBe('light');
  matches = true;
  act(() => {
    for (const fn of listeners) fn();
  });
  expect(screen.getByRole('button').textContent).toContain('dark');
  fireEvent.click(screen.getByRole('button'));
  expect(document.documentElement.dataset.theme).toBe('light');
});

it('leaves the theme color alone when the meta tag is missing', () => {
  document.head.innerHTML = '';
  render(
    <ThemeProvider>
      <Probe />
    </ThemeProvider>,
  );
  expect(document.documentElement.dataset.theme).toBe('light');
});
