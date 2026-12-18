// 매일 알림(D40) — 서비스 워커에 붙는 부분(vite.config.ts 의 workbox.importScripts).
// 알림을 받으면 보여 주고, 누르면 앱을 연다(이미 열려 있으면 그 창으로).
self.addEventListener('push', (event) => {
  let data = {}
  try {
    data = event.data ? event.data.json() : {}
  } catch {
    data = { body: event.data && event.data.text() }
  }
  const title = data.title || '수학 노트'
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || '오늘 한 판 할 시간이에요.',
      icon: 'icon-192.png',
      badge: 'icon-192.png',
      tag: data.tag || 'daily',
      data: { url: data.url || './' },
    }),
  )
})
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = new URL((event.notification.data && event.notification.data.url) || './', self.registration.scope).href
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) if (c.url.startsWith(self.registration.scope) && 'focus' in c) return c.focus()
      return self.clients.openWindow(url)
    }),
  )
})
