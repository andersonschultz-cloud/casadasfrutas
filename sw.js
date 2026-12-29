const prefix = 'casa-frutas-' + self.registration.scope,
  version = prefix + '3.0.0'
const assets = [
  './',
  'index.html',
  'painel.html',
  'config.js',
  'base.js',
  'painel.js',
  'vitrine.js',
  'cesta.js',
  'stories.js',
  'movimento.js',
  'flyer.js',
  'lib/qr.js',
  'lib/pdf.js',
  'estilo.css',
  'painel.css',
  'fonte.woff2',
  'titulo.woff2',
  'marca.svg',
  'icon-180.png',
  'icon-192.png',
  'icon-512.png',
  'manifest.webmanifest',
  'img/feira.webp',
  ...Array.from({ length: 16 }, (_, i) => 'img/' + i + '.webp'),
  ...Array.from({ length: 7 }, (_, i) => 'img/c' + i + '.webp'),
]
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(version)
      .then((c) =>
        c.addAll(
          assets.map((path) => new Request(new URL(path, self.registration.scope), { cache: 'reload' })),
        ),
      )
      .then(() => self.skipWaiting()),
  ),
)
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k.startsWith(prefix) && k !== version).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  ),
)
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || !u.href.startsWith(self.registration.scope)) return
  e.respondWith(
    caches.open(version).then(async (c) => {
      const hit = await c.match(e.request, { ignoreSearch: true })
      if (hit) return hit
      return fetch(e.request)
    }),
  )
})
