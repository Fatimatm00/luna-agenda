// Funciona sin internet y recibe texto compartido desde WhatsApp en Android.
const ARCHIVOS = ["./","./manifest.webmanifest","./icono-192.png","./assets/archivo-latin-ext-wdth-normal-7khWdh9v.woff2","./assets/archivo-latin-wdth-normal-DY7AcnAa.woff2","./assets/dist-CQ5W2m4m.js","./assets/drag-measure-BwIWiHWo.js","./assets/index-C5nAkB7v.css","./assets/index-DIeaeVzz.js","./assets/layout-fetched-CfVKUaBW.js","./assets/measure-CYjORupi.js"] // la compilación completa esta lista
const C = 'paddock-3e253376'
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())))
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C && x !== 'compartido').map(x => caches.delete(x)))).then(() => self.clients.claim())))
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url)
  if (u.origin !== location.origin) return
  if (r.method === 'POST' && u.pathname.endsWith('/compartir')) return e.respondWith((async () => {
    const f = await r.formData(), t = [f.get('title'), f.get('text'), f.get('url')].filter(Boolean).join('\n')
    await (await caches.open('compartido')).put('texto', new Response(t)); return Response.redirect('./?compartido=1', 303)
  })())
  if (r.method !== 'GET') return
  if (r.mode === 'navigate') return e.respondWith(fetch(r).then(x => { if (x.ok) { const y = x.clone(); caches.open(C).then(c => c.put('./', y)) } return x }).catch(() => caches.match('./')))
  e.respondWith(caches.match(r).then(x => x || fetch(r).then(y => { if (y.ok) { const z = y.clone(); caches.open(C).then(c => c.put(r, z)) } return y })))
})
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json() } catch { d = { titulo: e.data?.text() || 'Luna' } }
  e.waitUntil(self.registration.showNotification(d.titulo, { body: d.cuerpo, icon: './icono-192.png', badge: './icono-192.png', tag: d.id || undefined, data: { id: d.id },
    actions: d.id ? [{ action: 'hecho', title: 'Ya está' }, { action: 'luego', title: 'En 1 hora' }] : [] }))
})
self.addEventListener('notificationclick', e => {
  e.notification.close()
  const id = e.notification.data?.id, u = id ? `./?${e.action === 'hecho' ? 'hecho' : e.action === 'luego' ? 'luego' : 'abrir'}=${encodeURIComponent(id)}` : './'
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(c => c[0] ? c[0].navigate(u).then(w => w?.focus()) : self.clients.openWindow(u)))
})
