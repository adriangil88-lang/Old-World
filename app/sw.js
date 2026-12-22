// Service worker: la app funciona sin conexión tras la primera carga.
// - V (versión; subir en cada versión): código y datos ligeros (files.json › core, salvo hd/). Instalación ATÓMICA: si falla
//   una descarga no se instala y se conserva la versión anterior (antes se ignoraban los errores y se borraba la caché buena).
// - DATA (persistente): todo lo de hd/ (datos 3D y texturas). NO se borra al actualizar; solo se eliminan los archivos que ya no
//   figuran en files.json. offline.js descarga y verifica el «core»; las texturas HD (AVIF, ~490 MB) se bajan con el botón del
//   menú (mensaje {t:'hd'}).
const V = 'tow-v1002';
const DATA = 'tow-data';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const abs = (f) => new URL(f, self.registration.scope).href;
async function getOk(u, opt) { let last; for (let i = 0; i < 4; i++) { try { const r = await fetch(u, opt || { cache: 'reload' }); if (r.ok) return r; last = new Error(u + ' ' + r.status); } catch (e) { last = e; } await sleep(400 * (i + 1)); } throw last; }
self.addEventListener('install', (e) => { e.waitUntil((async () => {
  const c = await caches.open(V);
  const fr = await getOk('files.json', { cache: 'no-store' }); const L = await fr.clone().json(); await c.put('files.json', fr);
  const q = ['./', 'index.html'].concat(L.core.filter((f) => !f.startsWith('hd/') && f !== 'files.json'));
  const w = async () => { while (q.length) { const u = q.shift(); await c.put(u, await getOk(u)); } };
  await Promise.all([w(), w(), w(), w()]); // si algo falla, la instalación falla entera
  await self.skipWaiting();
})()); });
async function prune() { try {
  const r = await (await caches.open(V)).match('files.json'); if (!r) return; const L = await r.json();
  const ok = new Set(L.core.concat(L.hd).map(abs)); const d = await caches.open(DATA);
  for (const q of await d.keys()) if (!ok.has(q.url)) await d.delete(q);
} catch (_) { /* */ } }
self.addEventListener('activate', (e) => { e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== V && k !== DATA) await caches.delete(k);
  await prune(); await self.clients.claim();
})()); });
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET') return; const u = new URL(r.url); if (u.origin !== location.origin) return;
  e.respondWith((async () => {
    const hit = await caches.match(r, { ignoreSearch: true }); if (hit) return hit;
    try {
      const res = await fetch(r);
      if (res.status === 200) { const cp = res.clone(); caches.open(u.pathname.includes('/hd/') ? DATA : V).then((c) => c.put(r, cp)).catch(() => {}); }
      return res;
    } catch (_) {
      if (r.mode === 'navigate') { const h = (await caches.match('index.html')) || (await caches.match('./')); if (h) return h; }
      return new Response('', { status: 504, statusText: 'Sin conexion' });
    }
  })());
});
self.addEventListener('message', (e) => {
  if (!e.data || e.data.t !== 'hd') return; const src = e.source;
  e.waitUntil((async () => {
    const c = await caches.open(DATA); let L = { hd: [] }; try { L = await (await fetch('files.json', { cache: 'no-store' })).json(); } catch (_) { /* */ }
    const urls = L.hd.slice(); let done = 0, fail = 0; const say = (o) => { try { src && src.postMessage(Object.assign({ t: 'hd' }, o)); } catch (_) { /* */ } };
    const w = async () => { while (urls.length) { const u = urls.shift(); try { if (!(await caches.match(u))) { const r = await getOk(u, {}); await c.put(u, r); } } catch (_) { fail++; } done++; if (done % 10 === 0 || done === L.hd.length) say({ done, total: L.hd.length, fail }); } };
    await Promise.all([w(), w(), w(), w(), w()]); say({ done: L.hd.length, total: L.hd.length, fail, end: true });
  })());
});
