// 매일 알림(D40) — 서비스 워커에 붙는 부분(vite.config.ts 의 workbox.importScripts).
// 알림을 받으면 보여 주고, 누르면 앱을 연다(이미 열려 있으면 그 창으로).
self.addEventListener('push', (event) => {
  let data = {}
  try {
    data = event.data ? event.data.json() : {}
  } catch {
    data = { body: event.data && event.data.text() }
  }
  const title = data.title || '연필 퀘스트'
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || '오늘 한 판 할 시간이에요.',
      icon: 'icon-192.png',
      // 알림 줄의 작은 그림(안드로이드)은 흰 실루엣만 쓰인다 — 색 아이콘을 주면 흰 네모가 된다(D74)
      badge: 'badge-96.png',
      tag: data.tag || 'daily',
      data: { url: data.url || './' },
    }),
  )
})
// 알림으로 열었다는 표시(D87): 새로 열면 주소에 from=push, 이미 떠 있던 창을 앞으로 가져오면 메시지로 알린다.
// 부모님 화면의 '스스로 연 날'과 '알림으로 연 날'을 가르는 유일한 단서다 — 이 표시가 없으면 전부 '스스로'로 센다.
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const u = new URL((event.notification.data && event.notification.data.url) || './', self.registration.scope)
  u.searchParams.set('from', 'push')
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list)
        if (c.url.startsWith(self.registration.scope) && 'focus' in c) {
          c.postMessage({ type: 'mq-opened-from-push' })
          return c.focus()
        }
      return self.clients.openWindow(u.href)
    }),
  )
})
