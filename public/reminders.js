// Imported by the generated Workbox service worker. A push says only which reminder it is.
const PRACTICE = 'easy-chinese-practice';
const TEST = 'easy-chinese-test';
const CHECKS = 'easy-chinese-checks';

function kindOf(event) {
  try {
    return event.data?.json().kind;
  } catch {
    return undefined;
  }
}

self.addEventListener('push', (event) => {
  const kind = kindOf(event);
  const test = kind === 'test';
  const checks = kind === 'checks';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? '早上好' : hour < 18 ? '下午好' : '晚上好';
  event.waitUntil(
    self.registration.showNotification(
      test ? 'Easy Chinese' : greeting + ' · Easy Chinese',
      {
        body: test
          ? 'test notification'
          : checks
            ? '生词检查！A word check is ready.'
            : '复习一下吧！Time to do your exercises.',
        icon: new URL('pwa-192x192.png', self.registration.scope).href,
        tag: test ? TEST : checks ? CHECKS : PRACTICE,
        renotify: true,
      },
    ),
  );
});

self.addEventListener('notificationclick', (event) => {
  const { tag } = event.notification;
  if (![PRACTICE, TEST, CHECKS].includes(tag)) return;
  event.notification.close();
  const home = self.registration.scope;
  event.waitUntil(
    self.clients.matchAll({ type: 'window' }).then((windows) => {
      // Preserve unfinished exercises when the app is already open.
      const current = windows.find((client) => client.url.startsWith(home));
      if (current) return current.focus();
      return self.clients.openWindow(
        tag === CHECKS ? new URL('vocabulary/checks', home).href : home,
      );
    }),
  );
});
