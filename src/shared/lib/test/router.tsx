// Tests only: render a page inside a memory router. Not part of the public API.
import { render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import type { InitialEntry, RouteObject } from 'react-router';

// Renders `routes` at `entry`; `router.state.location` tells where the page sent the user.
export function renderRoute(routes: RouteObject[], entry: InitialEntry) {
  const router = createMemoryRouter(routes, { initialEntries: [entry] });
  return { router, ...render(<RouterProvider router={router} />) };
}
