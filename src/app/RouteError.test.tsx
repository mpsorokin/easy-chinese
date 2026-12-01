// @vitest-environment jsdom
import { StrictMode } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import RouteError from '@/app/RouteError.tsx';
import { t } from '@/shared/i18n/en.ts';
import { reloadOnce } from '@/shared/lib/staleBuild.ts';

const CHUNK = 'Failed to fetch dynamically imported module: /assets/Page-x.js';

function Crash({ message }: { message: string }): never {
  throw new Error(message);
}

function open(message: string) {
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: <Crash message={message} />,
        errorElement: <RouteError />,
      },
    ],
    { initialEntries: ['/'] },
  );
  return render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  );
}

describe('RouteError', () => {
  const reload = vi.fn();
  const location = window.location;

  beforeEach(() => {
    sessionStorage.clear();
    reload.mockClear();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { ...location, reload },
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: location,
    });
  });

  it('reloads a missing chunk', () => {
    open(CHUNK);
    expect(reload).toHaveBeenCalledOnce();
  });

  it('shows nothing while that reload is already running', () => {
    reloadOnce();
    reload.mockClear();
    const { container } = open(CHUNK);
    expect(reload).not.toHaveBeenCalled();
    expect(container.textContent).toBe('');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('shows the error page for anything else and can reload it', () => {
    open('x is undefined');
    expect(reload).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.getByRole('heading', { name: t.errorTitle })).toBeTruthy();
    expect(screen.getByText(t.errorText)).toBeTruthy();
    expect(
      screen.getByRole('link', { name: t.homeLabel }).getAttribute('href'),
    ).toBe(import.meta.env.BASE_URL);
    expect(console.error).toHaveBeenCalledWith(expect.any(Error));

    fireEvent.click(screen.getByRole('button', { name: t.reload }));
    expect(reload).toHaveBeenCalledOnce();
  });
});
