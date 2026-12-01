// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import {
  _resetInstallOffer,
  installMode,
  isInstalled,
  isIos,
  listenForInstallOffer,
  promptInstall,
} from '@/features/install-app/model/installOffer.ts';
import InstallCard from '@/features/install-app/ui/InstallCard.tsx';
import { t } from '@/shared/i18n/en.ts';

// A `beforeinstallprompt` as Chrome sends it; the user answers `outcome`.
function offerInstall(outcome: 'accepted' | 'dismissed' = 'accepted') {
  const event = Object.assign(
    new Event('beforeinstallprompt', { cancelable: true }),
    {
      prompt: vi.fn(() => Promise.resolve()),
      userChoice: Promise.resolve({ outcome }),
    },
  );
  act(() => {
    window.dispatchEvent(event);
  });
  return event;
}

const nav = (userAgent: string, platform = '', maxTouchPoints = 0) =>
  ({ userAgent, platform, maxTouchPoints }) as Navigator;

const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15';

beforeAll(() => listenForInstallOffer());
beforeEach(() => {
  localStorage.clear();
  _resetInstallOffer();
  window.matchMedia = vi.fn(() => ({ matches: false }) as MediaQueryList);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('installMode', () => {
  const base = {
    hasOffer: false,
    installed: false,
    ios: false,
    dismissed: false,
  };
  it('offers the browser dialog, else the iOS steps, else nothing', () => {
    expect(installMode({ ...base, hasOffer: true, ios: true })).toBe('prompt');
    expect(installMode({ ...base, ios: true })).toBe('ios');
    expect(installMode(base)).toBeUndefined();
  });
  it('stays away from the installed app and once dismissed', () => {
    expect(
      installMode({ ...base, hasOffer: true, installed: true }),
    ).toBeUndefined();
    expect(
      installMode({ ...base, ios: true, dismissed: true }),
    ).toBeUndefined();
  });
});

describe('platform checks', () => {
  it('tells iPhone and iPad from a Mac and Android', () => {
    expect(isIos(nav(IPHONE))).toBe(true);
    expect(isIos(nav('Mozilla/5.0 (Macintosh)', 'MacIntel', 5))).toBe(true);
    expect(isIos(nav('Mozilla/5.0 (Macintosh)', 'MacIntel', 0))).toBe(false);
    expect(isIos(nav('Mozilla/5.0 (Linux; Android 15)'))).toBe(false);
  });
  it('knows when it runs from the home screen', () => {
    expect(isInstalled(window)).toBe(false);
    window.matchMedia = vi.fn(() => ({ matches: true }) as MediaQueryList);
    expect(isInstalled(window)).toBe(true);
  });

  it('counts an iPhone home-screen launch even without display-mode', () => {
    const win = {
      matchMedia: () => ({ matches: false }),
      navigator: { standalone: true },
    } as unknown as Window;
    expect(isInstalled(win)).toBe(true);
  });

  it('does nothing when the browser has not offered to install', async () => {
    await expect(promptInstall()).resolves.toBe(false);
  });
});

describe('InstallCard', () => {
  it('shows nothing without an offer on a desktop browser', () => {
    const { container } = render(<InstallCard />);
    expect(container.innerHTML).toBe('');
  });

  it('opens the browser dialog once and hides after the install', async () => {
    render(<InstallCard className="home-panel" />);
    const event = offerInstall();
    expect(event.defaultPrevented).toBe(true);
    expect(screen.getByRole('heading', { name: t.install.title })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: t.install.button }));
    await act(() => event.userChoice);
    expect(event.prompt).toHaveBeenCalledOnce();
    expect(screen.queryByRole('button', { name: t.install.button })).toBeNull();

    offerInstall();
    act(() => {
      window.dispatchEvent(new Event('appinstalled'));
    });
    expect(screen.queryByRole('heading', { name: t.install.title })).toBeNull();
  });

  it('hides after the browser dialog is dismissed and can be offered again', async () => {
    render(<InstallCard />);
    const event = offerInstall('dismissed');
    fireEvent.click(screen.getByRole('button', { name: t.install.button }));
    await act(() => event.userChoice);
    expect(event.prompt).toHaveBeenCalledOnce();
    expect(screen.queryByRole('heading', { name: t.install.title })).toBeNull();

    offerInstall();
    expect(screen.getByRole('heading', { name: t.install.title })).toBeTruthy();
  });

  it('shows the Share-menu steps on an iPhone', () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(IPHONE);
    render(<InstallCard />);
    expect(screen.getByText(/Add to Home Screen/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: t.install.button })).toBeNull();
  });

  it('remembers "Not now"', () => {
    render(<InstallCard />);
    offerInstall();
    fireEvent.click(screen.getByRole('button', { name: t.install.dismiss }));
    expect(screen.queryByRole('heading', { name: t.install.title })).toBeNull();
    expect(localStorage.getItem('hanzi:installCardDismissed')).toBe('true');

    cleanup();
    render(<InstallCard />);
    offerInstall();
    expect(screen.queryByRole('heading', { name: t.install.title })).toBeNull();
  });

  it('stays hidden in the installed app', () => {
    window.matchMedia = vi.fn(() => ({ matches: true }) as MediaQueryList);
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(IPHONE);
    const { container } = render(<InstallCard />);
    offerInstall();
    expect(container.innerHTML).toBe('');
  });
});
