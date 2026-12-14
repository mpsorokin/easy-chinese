// Installing the app to the home screen.
//
// Chrome, Edge and Samsung Internet announce that the app can be installed with a
// `beforeinstallprompt` event, which may fire before the Home page has loaded, so it is
// caught from the start (src/app/main.tsx) and kept here until the Home card uses it.
// Safari has no such event: on iPhone and iPad the app is added by hand from the Share menu.
import { appStore } from '@/shared/lib/index.ts';

export type InstallOfferEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

let offer: InstallOfferEvent | undefined;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

export function listenForInstallOffer(target: Window = window): void {
  target.addEventListener('beforeinstallprompt', (event) => {
    // The Home card offers it instead of the browser's own mini-infobar.
    event.preventDefault();
    offer = event as InstallOfferEvent;
    emit();
  });
  target.addEventListener('appinstalled', () => {
    offer = undefined;
    emit();
  });
}

export const getInstallOffer = () => offer;
export const subscribeInstallOffer = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

// Shows the browser's install dialog. An offer can be shown only once. True if accepted.
export async function promptInstall(): Promise<boolean> {
  const event = offer;
  if (!event) return false;
  offer = undefined;
  emit();
  // prompt() rejects when the browser no longer allows it (already shown, page hidden).
  try {
    await event.prompt();
    return (await event.userChoice).outcome === 'accepted';
  } catch {
    return false;
  }
}

// Tests only: forget the offer.
export const _resetInstallOffer = () => {
  offer = undefined;
  emit();
};

// Opened from the home screen, or as an installed desktop app.
export const isInstalled = (win: Window = window): boolean =>
  win.matchMedia?.('(display-mode: standalone)').matches === true ||
  (win.navigator as Navigator & { standalone?: boolean }).standalone === true;

// Progress lives in localStorage, which the browser may clear under storage pressure.
// Installed, the app asks for it to be kept; browsers grant this without a prompt to an
// installed app (or refuse quietly).
export function keepStorageWhenInstalled(win: Window = window): void {
  if (isInstalled(win)) void win.navigator.storage?.persist?.().catch(() => {});
}

// iPhone and iPad; iPadOS reports itself as a Mac, but a Mac has no touch screen.
export const isIos = (nav: Navigator = navigator): boolean =>
  /iPad|iPhone|iPod/.test(nav.userAgent) ||
  (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);

// What the Home card shows: the browser's install button, the iOS steps, or nothing.
export type InstallMode = 'prompt' | 'ios' | undefined;
export const installMode = ({
  hasOffer,
  installed,
  ios,
  dismissed,
}: {
  hasOffer: boolean;
  installed: boolean;
  ios: boolean;
  dismissed: boolean;
}): InstallMode =>
  installed || dismissed
    ? undefined
    : hasOffer
      ? 'prompt'
      : ios
        ? 'ios'
        : undefined;

// "Not now" on the card is remembered, so it is not offered again.
export const installStore = appStore<{ installCardDismissed: boolean }>();
export const normalizeDismissed = (raw: unknown): boolean => raw === true;
