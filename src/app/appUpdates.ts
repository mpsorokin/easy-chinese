// Keeps an installed app on the latest version.
//
// iOS keeps an installed app's page alive for days and looks for a new service worker
// only when the app is started from scratch, not when it comes back from the background.
// So the app asks for one itself: every time it is shown again, and hourly while open.
// The new worker takes over at once (skipWaiting + clientsClaim), but this page still
// runs the old code until the next full load.
import type { router as appRouter } from '@/app/router.tsx';

export const CHECK_EVERY_MS = 60 * 60 * 1000;

type Registration = Pick<ServiceWorkerRegistration, 'update'>;
type Router = Pick<typeof appRouter, 'state' | 'subscribe' | 'createHref'>;

// Asks the server for a new service worker whenever the page is visible again.
// Returns a function that stops the checks.
export function checkForUpdates(registration: Registration): () => void {
  const check = () => {
    if (document.visibilityState !== 'visible' || !navigator.onLine) return;
    // Offline or a server error: the next check tries again.
    registration.update().catch(() => {});
  };
  document.addEventListener('visibilitychange', check);
  const timer = setInterval(check, CHECK_EVERY_MS);
  return () => {
    document.removeEventListener('visibilitychange', check);
    clearInterval(timer);
  };
}

// A new version took over while this page runs the old one. Reloading right away would
// throw away a character half written, so the next page the learner opens is loaded in
// full instead, which brings the new version.
export function loadNextPageInFull(
  router: Router,
  go: (href: string) => void = (href) => window.location.assign(href),
): () => void {
  const start = router.state.location;
  let done = false;
  const unsubscribe = router.subscribe((state) => {
    // Lazy pages show the target while loading; a page without loading only once there.
    const next =
      state.navigation.location ??
      (state.location !== start ? state.location : undefined);
    if (done || !next) return;
    done = true;
    unsubscribe();
    go(router.createHref(next));
  });
  return unsubscribe;
}
