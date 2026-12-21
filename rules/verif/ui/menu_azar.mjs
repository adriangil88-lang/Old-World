// v994: «Aleatorio» en cada grupo de opciones del menú de partida nueva, «Todo al azar», y condiciones de victoria al generar la partida
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const HTML = process.argv[2] || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../dist/viejo-mundo-single.html');
let bad = 0; const ck = (c, m) => { console.log((c ? '  ok  ' : '  FALLA ') + m); if (!c) bad++; };
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 820, height: 1180 } })).newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.addInitScript(() => { window.__TOW_AUTOACK = true; });
await p.goto(pathToFileURL(HTML).href); await p.waitForFunction(() => window.__TOW && window.__TOW.newGame, null, { timeout: 60000 });
await p.waitForSelector('#tNew', { timeout: 30000 }); await p.click('#tNew'); await p.waitForSelector('#sGame', { timeout: 30000 });
const info = await p.evaluate(() => ({ segs: ['sTbl', 'sGame', 'sTer', 'sComp', 'sGend', 'sAlt', 'sSec'].map((id) => [id, !!document.querySelector('#' + id + ' .rnd')]), sels: ['sSide', 'sOpp', 'sLimit', 'sScn', 'sSecret'].map((id) => [id, !!document.getElementById(id)?.nextElementSibling?.querySelector('.rnd')]), all: !!document.getElementById('mAllRnd') }));
for (const [id, v] of [...info.segs, ...info.sels]) ck(v, `${id}: tiene su botón Aleatorio`); ck(info.all, 'botón «Todo al azar»');
const seen = new Set();
for (let i = 0; i < 8; i++) { await p.click('#mAllRnd'); await p.waitForTimeout(150); seen.add(await p.evaluate(() => JSON.stringify([window.__TOW.setup.scn, window.__TOW.setup.side, window.__TOW.setup.opp, window.__TOW.setup.limit, window.__TOW.setup.tmode, window.__TOW.setup.gend]))); }
ck(seen.size > 1, `«Todo al azar» cambia las opciones (${seen.size} combinaciones distintas en 8 pulsaciones)`);
ck(await p.evaluate(() => { const s = window.__TOW.setup; return s.limit >= 400 && !!s.scn && !!s.side && !!s.opp; }), 'las opciones sorteadas son coherentes');
await p.evaluate(() => { const m = document.getElementById('modal'); m.hidden = true; m.innerHTML = ''; });
await p.evaluate(() => { Object.assign(window.__TOW.setup, { scn: 'glory', tmode: 'classic', sec: 'none', secret: 'none', gend: 'auto', comp: 'open', tsize: 'std', limit: 1000 }); });
await p.evaluate(() => window.__TOW.newGame({ mode: 'ai', level: 'medium', side: 'empire', opp: 'orcs', limit: 1000, seed: 7 }));
await p.waitForFunction(() => window.__TOW.G && window.__TOW.G.s, null, { timeout: 60000 });
for (let i = 0; i < 80 && !(await p.$('#vcOk')); i++) { await p.evaluate(() => { const d = document.getElementById('dice'); if (d && !d.hidden) d.querySelector('button')?.click(); }); await p.waitForTimeout(400); }
const t = await p.evaluate(() => document.querySelector('#modal')?.innerText || '');

ck(/Condiciones de victoria/.test(t) && /Cómo se gana/.test(t) && /Cuándo termina/.test(t), 'al generar la partida se explican las condiciones de victoria');
ck(/100 PV/.test(t), 'explica la diferencia de PV');
ck(errs.length === 0, 'sin errores de página ' + errs.join(' | ')); await b.close();
process.exit(bad ? 1 : 0);
