// v995: el editor de ejército agrupa las opciones (Armas/Armadura/Opciones…) y cada opción/objeto tiene un 👁 con su informe de ventajas e inconvenientes
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const HTML = process.argv[2] || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../dist/viejo-mundo-single.html');
let bad = 0; const ck = (c, m) => { console.log((c ? '  ok  ' : '  FALLA ') + m); if (!c) bad++; };
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 820, height: 1180 } })).newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.addInitScript(() => { window.__TOW_NOACK = true; });
await p.goto(pathToFileURL(HTML).href); await p.waitForFunction(() => window.__TOW && window.__TOW.newGame, null, { timeout: 60000 });
await p.waitForSelector('#tNew'); await p.click('#tNew'); await p.waitForSelector('#edA', { timeout: 30000 });
await p.click('#edA'); await p.waitForSelector('.edrow', { timeout: 30000 });
let seen = 0;
for (const fac of ['empire', 'orcs']) {
  await p.evaluate((f) => { const r = [...document.querySelectorAll('.edrow')].find((x) => /General|Capit|Warboss|Jefe|Gran Jefe/i.test(x.innerText)); if (r) r.querySelector('button[data-d="1"]')?.click(); }, fac);
  await p.waitForTimeout(200); break;
}
const rows = await p.$$('.edrow'); ck(rows.length > 5, 'el editor lista unidades');
// abre las opciones de la primera unidad con opciones
let opened = false;
for (const r of await p.$$('.edrow')) { const bt = await r.$('button[data-d="i"]'); if (!bt) continue; await bt.click(); await p.waitForTimeout(150); if (await p.$('button.eye[data-w="o"]')) { opened = true; break; } }
ck(opened, 'hay botones 👁 en las opciones');
const heads = await p.evaluate(() => [...document.querySelectorAll('.ed b')].map((x) => x.textContent.trim()).filter((t) => /^(Armas|Disparo|Armadura|Opciones|Montura):$/.test(t)));
ck(heads.length >= 1, 'secciones: ' + heads.join(' '));
const eye = await p.$('button.eye[data-w="o"]'); await eye.click(); await p.waitForTimeout(200);
const t = await p.evaluate(() => [...document.querySelectorAll('.pvov.inf')].map((n) => n.innerText).join(' ') || document.querySelector('#modal')?.innerText || '');
ck(/Ventajas|Inconvenientes|Qué cambia/.test(t), 'el informe explica qué cambia / ventajas / inconvenientes');
await p.evaluate(() => document.getElementById('infClose')?.click());
ck(errs.length === 0, 'sin errores de página ' + errs.join(' | ')); await b.close();
process.exit(bad ? 1 : 0);
