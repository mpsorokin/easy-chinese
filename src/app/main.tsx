import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import ThemeProvider from '@/app/theme/ThemeProvider.tsx';
import '@/app/styles/base.css';
import { appStore, migratePrefix } from '@/shared/lib/index.ts';
import { STORAGE_PREFIX } from '@/shared/config/index.ts';
import { reloadOnce } from '@/shared/lib/index.ts';
import { router } from '@/app/router.tsx';
import { registerSW } from 'virtual:pwa-register';
import { checkForUpdates, loadNextPageInFull } from '@/app/appUpdates.ts';
import {
  keepStorageWhenInstalled,
  listenForInstallOffer,
} from '@/features/install-app/index.ts';

// Storage prefix was renamed from `propis:` to `hanzi:`; carry over existing data once,
// instead of scanning every key on each start.
const migrations = appStore<{ 'migrated:propis': boolean }>();
if (
  !migrations.get('migrated:propis', (raw) => raw === true) &&
  migratePrefix('propis:', STORAGE_PREFIX)
)
  migrations.set('migrated:propis', true);

// A chunk of an older build is gone after an update: reload into the new version. If it
// can't (it just did), the error reaches the router's error page instead.
// The reload opens the page that was being navigated to, so the tap isn't lost.
window.addEventListener('vite:preloadError', (event) => {
  const next = router.state.navigation.location;
  if (reloadOnce(next && router.createHref(next))) event.preventDefault();
});

// The browser's install offer can come before the Home page has loaded.
listenForInstallOffer();
keepStorageWhenInstalled();

// Installed app: look for a new version on every return to it (see appUpdates.ts).
let updated = false;
registerSW({
  immediate: true,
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
