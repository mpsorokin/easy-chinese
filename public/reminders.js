// Imported by the generated Workbox service worker. A push says only which reminder it is.
const PRACTICE = 'easy-chinese-practice';
const TEST = 'easy-chinese-test';

function isTest(event) {
  try {
    return event.data?.json().kind === 'test';
  } catch {
    return false;
  }
}

self.addEventListener('push', (event) => {
  const test = isTest(event);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? '早上好' : hour < 18 ? '下午好' : '晚上好';
  event.waitUntil(
    self.registration.showNotification(
      test ? 'Easy Chinese' : greeting + ' · Easy Chinese',
      {
        body: test
          ? 'test notification'
          : '复习一下吧！Time to do your exercises.',
        icon: new URL('pwa-192x192.png', self.registration.scope).href,
        tag: test ? TEST : PRACTICE,
        renotify: true,
      },
    ),
  );
});

self.addEventListener('notificationclick', (event) => {
  if (![PRACTICE, TEST].includes(event.notification.tag)) return;
  event.notification.close();
  const home = self.registration.scope;
  event.waitUntil(
    self.clients.matchAll({ type: 'window' }).then((windows) => {
      // Preserve unfinished exercises when the app is already open.
      const current = windows.find((client) => client.url.startsWith(home));
      return current ? current.focus() : self.clients.openWindow(home);
    }),
  );
});
