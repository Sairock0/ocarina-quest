/* Guarda la app para usarla sin internet. Sube VERSION al publicar cambios.
   vendor/ (TensorFlow.js y Basic Pitch, unos 2 MB) no se descarga al instalar: se guarda la primera vez que se usa. */
const VERSION = 'ocarina-quest-v8';
const FILES = ['./', 'index.html', 'app.css', 'app.js', 'data.js', 'import.js', 'audio.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png',
  'fonts/figtree-latin-400-normal.woff2', 'fonts/figtree-latin-500-normal.woff2', 'fonts/figtree-latin-600-normal.woff2', 'fonts/noto-music-music-400-normal.woff2'];
/* Al instalar, descarga todo de nuevo (sin la caché HTTP del navegador) para no guardar una versión vieja. */
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
/* Primero la red (así se ve siempre la última versión) y, sin internet o si tarda más de 4 s, la copia guardada. */
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    try {
      const net = req.mode === 'navigate' ? fetch(req) : fetch(req, { cache: 'no-cache' });
      const r = await Promise.race([net, new Promise((_, no) => setTimeout(() => no(new Error('lento')), 4000))]);
      if (r && r.ok) c.put(req, r.clone());
      return r;
    } catch (err) {
      const hit = await c.match(req, { ignoreSearch: true });
      return hit || fetch(req);
    }
  })());
});
