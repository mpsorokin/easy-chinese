import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { t } from '@/shared/i18n/index.ts';

const rpc = vi.hoisted(() => vi.fn());
vi.mock('@/shared/api/index.ts', () => ({
  hasAccounts: true,
  loadSupabase: () => Promise.resolve({ rpc }),
}));

const testAt = '2026-12-23T08:05:00+00:00';
const subscription = {
  endpoint: 'https://web.push.apple.com/device',
  options: { applicationServerKey: new Uint8Array([251, 255]).buffer },
  toJSON: () => ({ keys: { p256dh: 'public', auth: 'secret' } }),
  unsubscribe: vi.fn(() => Promise.resolve(true)),
};
const manager = {
  getSubscription: vi.fn(),
  subscribe: vi.fn(() => Promise.resolve(subscription)),
};

async function change(action: 'status' | 'enable' | 'disable' | 'test') {
  const { changeReminders } = await import('./reminders.ts');
  return changeReminders(action);
}
const called = () => rpc.mock.calls.map(([name]) => String(name));

function allow(permission: NotificationPermission) {
  const Notification = {
    permission,
    requestPermission: () => Promise.resolve(permission),
  };
  vi.stubGlobal('Notification', Notification);
  vi.stubGlobal('window', {
    isSecureContext: true,
    Notification,
    PushManager: {},
  });
}

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  vi.stubEnv('VITE_VAPID_PUBLIC_KEY', '-_8');
  vi.stubGlobal('navigator', {
    onLine: true,
    serviceWorker: {
      getRegistration: () =>
        Promise.resolve({ active: {}, pushManager: manager }),
    },
  });
  allow('granted');
  manager.getSubscription.mockResolvedValue(subscription);
  rpc.mockImplementation((name: string) => ({
    abortSignal: () =>
      Promise.resolve({
        data: {
          daily: name !== 'disable_reminders',
          testAt: name === 'schedule_test_reminder' ? testAt : null,
        },
        error: null,
      }),
  }));
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it('turns this device on before it schedules the test for all devices', async () => {
  manager.getSubscription.mockResolvedValue(null);
  expect(await change('test')).toEqual({
    daily: true,
    testAt: Date.parse(testAt),
  });
  expect(manager.subscribe).toHaveBeenCalledOnce();
  expect(called()).toEqual(['enable_reminders', 'schedule_test_reminder']);
  expect(rpc.mock.calls[0]?.[1]).toMatchObject({
    p_endpoint: subscription.endpoint,
    p_p256dh: 'public',
    p_auth: 'secret',
  });
});

it('turns the device off', async () => {
  expect(await change('disable')).toEqual({ daily: false, testAt: 0 });
  expect(called()).toEqual(['disable_reminders']);
});

it('replaces a subscription made with another server key', async () => {
  vi.stubEnv('VITE_VAPID_PUBLIC_KEY', 'another');
  await change('enable');
  expect(subscription.unsubscribe).toHaveBeenCalledOnce();
  expect(manager.subscribe).toHaveBeenCalledOnce();
});

it('asks the server nothing without permission', async () => {
  allow('denied');
  expect(await change('status')).toEqual({ daily: false, testAt: 0 });
  await expect(change('test')).rejects.toThrow(t.reminders.denied);
  expect(rpc).not.toHaveBeenCalled();
});

describe('stopReminders', () => {
  const stop = async () => {
    const { stopReminders } = await import('./reminders.ts');
    await stopReminders();
  };

  it('tells the server and removes the subscription', async () => {
    await stop();
    expect(called()).toEqual(['disable_reminders']);
    expect(subscription.unsubscribe).toHaveBeenCalledOnce();
  });

  it('removes the subscription when the server cannot be told', async () => {
    rpc.mockImplementation(() => ({
      abortSignal: () => Promise.resolve({ data: null, error: {} }),
    }));
    await stop();
    expect(subscription.unsubscribe).toHaveBeenCalledOnce();
    vi.clearAllMocks();
    Object.assign(navigator, { onLine: false });
    await stop();
    expect(rpc).not.toHaveBeenCalled();
    expect(subscription.unsubscribe).toHaveBeenCalledOnce();
  });

  it('does nothing on a device without reminders', async () => {
    manager.getSubscription.mockResolvedValue(null);
    await stop();
    vi.stubGlobal('navigator', {});
    await stop();
    expect(rpc).not.toHaveBeenCalled();
  });
});
