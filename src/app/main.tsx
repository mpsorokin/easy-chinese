import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import ThemeProvider from '@/app/theme/ThemeProvider.tsx';
import '@/app/styles/base.css';
import { isLoadingOptional, reloadOnce } from '@/shared/lib/index.ts';
import { router } from '@/app/router.tsx';
import { registerSW } from 'virtual:pwa-register';
import { checkForUpdates, loadNextPageInFull } from '@/app/appUpdates.ts';
import { startAutoWordStatuses } from '@/app/autoWordStatuses.ts';
import { startAutoSync } from '@/features/account/index.ts';
import {
  keepStorageWhenInstalled,
  listenForInstallOffer,
} from '@/features/install-app/index.ts';

// A chunk of an older build is gone after an update: reload into the new version. If it
// can't (it just did), the error reaches the router's error page instead.
// The reload opens the page that was being navigated to, so the tap isn't lost.
window.addEventListener('vite:preloadError', (event) => {
  if (isLoadingOptional()) return;
  const next = router.state.navigation.location;
  if (reloadOnce(next && router.createHref(next))) event.preventDefault();
});

// The browser's install offer can come before the Home page has loaded.
listenForInstallOffer();
keepStorageWhenInstalled();
startAutoSync();
startAutoWordStatuses();

// Installed app: look for a new version on every return to it (see appUpdates.ts).
// Registered on the window's `load` event (no `immediate`), so the precache downloads
// after the first page's own chunks and images, not alongside them.
let updated = false;
registerSW({
  onRegisteredSW: (_url, registration) => {
    if (registration) checkForUpdates(registration);
  },
  // A new version is active: switch to it on the next page instead of reloading now.
  onNeedReload: () => {
    if (updated) return;
    updated = true;
    loadNextPageInFull(router);
  },
});

const root = document.getElementById('root');
if (!root) throw new Error('Root element #root not found');

createRoot(root).render(
  <StrictMode>
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>
  </StrictMode>,
);
