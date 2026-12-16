const CACHE = 'coffeecalc-v4'
const SHELL = ['./', './manifest.json', './favicon.svg', './fonts/space-grotesk-latin.woff2', './fonts/space-grotesk-latin-ext.woff2']

async function save(request, response) {
  const cache = await caches.open(CACHE)
  const isHtml = response.headers.get('content-type')?.includes('text/html')
  const assets = isHtml ? ((await response.clone().text()).match(/\.\/assets\/[^"]+/g) ?? []) : []
  await cache.addAll(assets)
  await cache.put(request, response)
  if (!assets.length) return
  const keep = assets.map((a) => new URL(a, self.registration.scope).href)
  for (const old of await cache.keys()) {
    if (old.url.includes('/assets/') && !keep.includes(old.url)) await cache.delete(old)
  }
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
