// Service worker: la app funciona sin conexión tras la primera carga.
// Instalación: precarga TODO el código, datos y modelos (files.json › core) de forma tolerante (un fallo no invalida el resto).
// Las texturas HD (AVIF, ~470 MB) se descargan con el botón «Descargar todo» del menú (mensaje {t:'hd'}).
const V = 'tow-v866';
self.addEventListener('install', (e) => { e.waitUntil((async () => {
  const c = await caches.open(V); let L = { core: [] };
  try { L = await (await fetch('files.json', { cache: 'no-store' })).json(); } catch (_) {}
  const urls = ['./', 'index.html'].concat(L.core); let i = 0;
  const w = async () => { while (i < urls.length) { const u = urls[i++]; try { if (!(await c.match(u))) { const r = await fetch(u, { cache: 'reload' }); if (r.ok) await c.put(u, r); } } catch (_) {} } };
  await Promise.all([w(), w(), w(), w()]); self.skipWaiting();
})()); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((r) => { const copy = r.clone(); if (r.ok && new URL(e.request.url).origin === location.origin) caches.open(V).then((c) => c.put(e.request, copy)); return r; }).catch(() => hit)));
});
self.addEventListener('message', (e) => {
  if (!e.data || e.data.t !== 'hd') return; const src = e.source;
  e.waitUntil((async () => {
    const c = await caches.open(V); let L = { hd: [] }; try { L = await (await fetch('files.json', { cache: 'no-store' })).json(); } catch (_) {}
    const urls = L.hd; let i = 0, done = 0, fail = 0; const say = (o) => { try { src && src.postMessage(Object.assign({ t: 'hd' }, o)); } catch (_) {} };
    const w = async () => { while (i < urls.length) { const u = urls[i++]; try { if (!(await c.match(u))) { const r = await fetch(u); if (r.ok) await c.put(u, r); else fail++; } } catch (_) { fail++; } done++; if (done % 10 === 0 || done === urls.length) say({ done, total: urls.length, fail }); } };
    await Promise.all([w(), w(), w(), w(), w()]); say({ done: urls.length, total: urls.length, fail, end: true });
  })());
});
