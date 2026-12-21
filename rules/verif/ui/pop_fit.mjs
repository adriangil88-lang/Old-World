// v992: las ventanas emergentes (reactPop/noticePop/spellPop) SIEMPRE caben en el área de juego (#stage), aunque haya un tamaño/zoom/posición guardado enorme.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const HTML = process.argv[2] || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../dist/viejo-mundo-single.html');
let bad = 0; const ck = (c, m) => { console.log((c ? '  ok  ' : '  FALLA ') + m); if (!c) bad++; };
for (const [name, vp] of [['iPad horizontal', { width: 1180, height: 820 }], ['iPad vertical', { width: 820, height: 1180 }], ['iPhone horizontal', { width: 844, height: 390 }]]) {
  console.log('== ' + name); const b = await chromium.launch(); const ctx = await b.newContext({ viewport: vp }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(() => { window.__TOW_NOACK = true; localStorage.setItem('tow_popgeo', JSON.stringify({ 'reactPop:tb': { z: 2.6, w: 1100, h: 1000, dx: 700, dy: 500 }, 'noticePop:n': { z: 2.2, w: 900, dx: -800, dy: -400 } })); });
  await p.goto(pathToFileURL(HTML).href); await p.waitForFunction(() => window.__TOW && window.__TOW.newGame, null, { timeout: 60000 });
  await p.evaluate(() => window.__TOW.newGame({ mode: 'hot', level: 'medium', side: 'empire', opp: 'orcs', limit: 1000, seed: 7 }));
  await p.waitForFunction(() => window.__TOW.G && window.__TOW.G.s, null, { timeout: 60000 }); await p.waitForTimeout(1200);
  for (const [id, cls] of [['reactPop', 'tbcard ncard'], ['noticePop', 'ncard']]) {
    await p.evaluate(([id, cls]) => { let el = document.getElementById(id); if (!el) { el = document.createElement('div'); el.id = id; document.body.appendChild(el); } el.innerHTML = `<div class="card ${cls}"><div class="tbscroll"><p class="nmsg"><b>Prueba</b><br>${'Texto largo de la ventana. '.repeat(60)}</p></div><div class="nrow ackrow"><button class="btn" id="okx${id}">OK</button></div></div>`; el.hidden = false; }, [id, cls]);
    await p.waitForTimeout(500);
    const r = await p.evaluate((id) => { const c = document.querySelector('#' + id + ' .card').getBoundingClientRect(), s = document.getElementById('stage').getBoundingClientRect(), ok = document.getElementById('okx' + id).getBoundingClientRect(); return { c: [c.left, c.top, c.right, c.bottom].map(Math.round), s: [s.left, s.top, s.right, s.bottom].map(Math.round), okIn: ok.bottom <= s.bottom + 1 && ok.top >= s.top - 1 && ok.right <= s.right + 1 && ok.left >= s.left - 1 }; }, id);
    ck(r.c[0] >= r.s[0] - 1 && r.c[1] >= r.s[1] - 1 && r.c[2] <= r.s[2] + 1 && r.c[3] <= r.s[3] + 1, `${id}: la ventana ${r.c} cabe en el área de juego ${r.s}`);
    ck(r.okIn, `${id}: el botón OK queda visible dentro del área de juego`);
    await p.evaluate((id) => { const e = document.getElementById(id); e.hidden = true; e.innerHTML = ''; }, id);
  }
  ck(errs.length === 0, 'sin errores de página ' + errs.join(' | ')); await b.close();
}
process.exit(bad ? 1 : 0);
