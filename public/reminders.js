// Imported by the generated Workbox service worker. Push carries no study data.
self.addEventListener('push', (event) => {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? '早上好' : hour < 18 ? '下午好' : '晚上好';
  event.waitUntil(
    self.registration.showNotification(greeting + ' · Easy Chinese', {
      body: '复习一下吧！Time for a quick review of your exercises.',
      icon: new URL('pwa-192x192.png', self.registration.scope).href,
      tag: 'easy-chinese-practice',
      renotify: true,
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  if (event.notification.tag !== 'easy-chinese-practice') return;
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
