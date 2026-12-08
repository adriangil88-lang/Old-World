// Humo de interfaz (Playwright): arranca el juego en escritorio y iPhone 14 Pro, juega algunas acciones y exige 0 errores de página y lienzo 3D no vacío.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const HTML = process.argv[2] || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../dist/viejo-mundo-single.html');
let bad = 0; const ck = (c, m) => { console.log((c ? '  ok  ' : '  FALLA ') + m); if (!c) bad++; };
for (const [name, opts] of [['escritorio', { viewport: { width: 1280, height: 800 } }], ['iPhone 14 Pro', { ...devices['iPhone 14 Pro'] }]]) {
  console.log('== ' + name); const b = await chromium.launch(); const p = await (await b.newContext(opts)).newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(() => { window.__TOW_NOACK = true; }); await p.goto(pathToFileURL(HTML).href); await p.waitForFunction(() => window.__TOW && window.__TOW.newGame, null, { timeout: 60000 });
  await p.evaluate(() => window.__TOW.newGame({ mode: 'hot', level: 'medium', side: 'empire', opp: 'orcs', limit: 1000, seed: 7 }));
  await p.waitForFunction(() => window.__TOW.G && window.__TOW.G.s, null, { timeout: 60000 }); await p.waitForTimeout(1500);
  const st = await p.evaluate(() => { const s = window.__TOW.G.s; return { units: s.units.length + (s.pend || []).length, phase: s.phase }; });
  ck(st.units > 4, 'partida creada con ' + st.units + ' unidades (fase ' + st.phase + ')');
  const px = await p.evaluate(() => { const c = document.getElementById('cv'); const t = document.createElement('canvas'); t.width = 64; t.height = 64; const g = t.getContext('2d'); g.drawImage(c, 0, 0, 64, 64); const d = g.getImageData(0, 0, 64, 64).data; const set = new Set(); for (let i = 0; i < d.length; i += 4) set.add(d[i] >> 4 << 8 | d[i + 1] >> 4 << 4 | d[i + 2] >> 4); return set.size; }).catch(() => 0);
  ck(px > 3, 'el lienzo no está en blanco (' + px + ' colores)');
  await p.evaluate(() => document.getElementById('btnMenu')?.click()); await p.waitForTimeout(400); ck(!!(await p.locator('#gmGfx').count()), 'el menú se abre');
  ck(errs.length === 0, 'sin errores de página ' + errs.join(' | ')); await b.close();
}
process.exit(bad ? 1 : 0);
