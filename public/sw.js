const CACHE = 'coffeecalc-v3'
const SHELL = ['./', './index.html', './manifest.json', './favicon.svg']

async function save(request, response) {
  const cache = await caches.open(CACHE)
  if (response.headers.get('content-type')?.includes('text/html')) {
    const html = await response.clone().text()
    await cache.addAll(html.match(/\.\/assets\/[^"]+/g) ?? [])
  }
  await cache.put(request, response)
}

self.addEventListener('install', (e) => {
  e.waitUntil(
    Promise.all(
      SHELL.map(async (url) => {
        const res = await fetch(url)
        if (!res.ok) throw new Error(url)
        await save(url, res)
      }),
    ),
  )
  self.skipWaiting()
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k.startsWith('coffeecalc-') && k !== CACHE).map((k) => caches.delete(k)),
      ),
    ),
  )
  self.clients.claim()
})

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return
  const network = fetch(e.request)
  e.waitUntil(
    network
      .then((res) => (res.ok || res.type === 'opaque') && save(e.request, res.clone()))
      .catch(() => {}),
  )
  e.respondWith(caches.match(e.request, { ignoreVary: true }).then((cached) => cached || network))
})
