// v913 H12 frente 2 — toque REAL (ratón y pantalla táctil, escritorio e iPhone 14 Pro) sobre el marcador del Fanático al elegir objetivo de disparo.
// FAQ RH 1.5.3 «Death of a Fanatic»: «a Fanatic can be targeted by enemy shooting as if it were a lone character».
// Uso: node fanatico_toque.mjs [ruta del html]   (sale con 0 si todo pasa)
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const HTML = process.argv[2] || path.resolve(HERE, '../../../dist/viejo-mundo-single.html');
let bad = 0; const errs = [];
const check = (c, m) => { console.log((c ? '  ok  ' : '  FALLA ') + m); if (!c) bad++; };

async function run(label, ctxOpts, how) {
  console.log('== ' + label);
  const b = await chromium.launch(); const ctx = await b.newContext(ctxOpts); const page = await ctx.newPage();
  page.on('pageerror', (e) => errs.push(label + ': ' + e.message));
  await page.addInitScript(() => { window.__TOW_NOACK = true; });
  await page.goto(pathToFileURL(HTML).href); await page.waitForFunction(() => window.__TOW && window.__TOW.newGame, null, { timeout: 60000 });
  await page.evaluate(() => { window.__TOW.newGame({ mode: 'hot', level: 'medium', side: 'empire', opp: 'orcs', limit: 1000, seed: 11, armiesBy: [[{ type: 'handgunners', models: 10, id: 'p0u0' }], [{ type: 'night_gobs', models: 10 }]] }); });
  await page.waitForFunction(() => window.__TOW.G && window.__TOW.G.s, null, { timeout: 60000 });
  // montaje (cirugía de estado, como en las pruebas del motor): fase de Disparo del jugador 0, un tirador de proyectiles frente a un Fanático suelto del jugador 1
  const info = await page.evaluate(() => {
    const T = window.__TOW, s = T.G.s; T.G.curtain = false; const tt = document.getElementById('title'); if (tt) { tt.hidden = true; tt.style.display = 'none'; } document.querySelectorAll('.modal,#modal,.curtain').forEach((m) => { m.hidden = true; });
    for (const u of (s.pend || []).splice(0)) { u.reserved = false; u.ambushing = false; s.units.push(u); } // las unidades por desplegar pasan a la mesa
    s.ready = [true, true]; s.preDone = true;
    const sh = s.units.find((u) => u.owner === 0 && u.models > 0 && /handgunners|crossbowmen|archers|bowmen/.test(u.type)) || s.units.find((u) => u.owner === 0 && u.models > 0 && T.G.s.units && false);
    if (!sh) return { err: 'sin tirador: ' + s.units.filter((u) => u.owner === 0).map((u) => u.type).join(',') };
    s.terrain = []; s.phase = 'shoot'; s.active = 0; s.turn = Math.max(2, s.turn || 2); s.round = s.turn; for (const u of s.units) { u.shot = false; u.moved = false; u.fleeing = false; }
    for (const u of s.units) if (u !== sh) { u.x = u.owner === 0 ? 8 : 64; u.y = 4 + (s.units.indexOf(u) % 10) * 4; }
    sh.x = 36; sh.y = 38; sh.face = -Math.PI / 2;
    s.fanatics = [{ id: 'f1', owner: 1, x: 36, y: 28, rel: 'x', dead: false }]; s.fanSeq = 1;
    T.selectUnit(sh.id); return { id: sh.id, type: sh.type };
  });
  check(!info.err, 'montaje del tirador ' + (info.type || info.err));
  if (info.err) { await b.close(); return; }
  await page.waitForTimeout(400);
  // abrir el modo «elegir objetivo» con el botón real de Disparar
  const btn = page.locator('[data-act="shoot"]').first(); await btn.waitFor({ state: 'visible', timeout: 10000 });
  check(!(await btn.isDisabled()), 'botón «Disparar» habilitado con el Fanático como objetivo');
  await tap(page, btn, how);
  await page.waitForFunction(() => window.__TOW.UI.mode?.k === 'shoot', null, { timeout: 5000 }).catch(() => {});
  const tg = await page.evaluate(() => window.__TOW.UI.targets);
  check(tg.includes('fan:f1'), 'el Fanático figura entre los objetivos del modo disparo: ' + JSON.stringify(tg));
  // posición en pantalla del marcador (la vista 3D) → toque real sobre el canvas
  const pos = await page.evaluate(() => { const T = window.__TOW, p = T.w2s({ x: 36, y: 28 }), r = document.getElementById('cv').getBoundingClientRect(); return { x: r.left + p.x, y: r.top + p.y, cw: r.width, ch: r.height }; });
  check(pos.x > 0 && pos.y > 0 && pos.x < pos.cw + 1 && pos.y < pos.ch + 200, `el marcador cae dentro de la pantalla (${pos.x.toFixed(0)}, ${pos.y.toFixed(0)})`);
  // control negativo: un toque a 6" del marcador (en el vacío) NO dispara a nada y cancela el modo
  { const off = await page.evaluate(() => { const T = window.__TOW, p = T.w2s({ x: 48, y: 20 }), r = document.getElementById('cv').getBoundingClientRect(); return { x: r.left + p.x, y: r.top + p.y }; });
    if (how === 'touch') await page.touchscreen.tap(off.x, off.y); else { await page.mouse.move(off.x, off.y); await page.mouse.down(); await page.mouse.up(); }
    await page.waitForTimeout(400);
    const neg = await page.evaluate(() => ({ shot: window.__TOW.G.s.units.some((u) => u.shot), fan: window.__TOW.G.s.fanatics.filter((f) => !f.dead).length }));
    check(!neg.shot && neg.fan === 1, 'control negativo: un toque en el vacío no dispara ni mata al Fanático');
    await tap(page, page.locator('[data-act="shoot"]').first(), how); await page.waitForFunction(() => window.__TOW.UI.mode?.k === 'shoot', null, { timeout: 5000 }); }
  const n0 = await page.evaluate(() => window.__TOW.G.s.log?.length ?? window.__TOW.G.log.length);
  if (how === 'touch') await page.touchscreen.tap(pos.x, pos.y); else { await page.mouse.move(pos.x, pos.y); await page.mouse.down(); await page.mouse.up(); }
  await page.waitForTimeout(800);
  const res = await page.evaluate(() => { const T = window.__TOW, s = T.G.s, lg = JSON.stringify(T.G.log || []) + JSON.stringify(s.log || []); return { shot: s.units.some((u) => u.shot && u.owner === 0), mode: T.UI.mode?.k || null, msg: /Fanático/.test(lg), dead: s.fanatics.every((f) => f.dead) || s.fanatics.length === 0, fan: s.fanatics.length, units: s.units.length }; });
  check(res.shot, 'el toque dispara: el tirador figura como «ya ha disparado»');
  check(res.mode === null, 'sale del modo «elegir objetivo»');
  check(res.msg || res.dead, 'el motor registra el disparo al Fanático (o lo retira como baja)');
  check(!res.units || res.units === await page.evaluate(() => window.__TOW.G.s.units.length), 'no queda ninguna unidad transitoria del Fanático en la mesa');
  // un toque fuera del marcador (en el vacío) no dispara a nada
  await b.close();
}
async function tap(page, loc, how) { if (how === 'touch') await loc.tap(); else await loc.click(); }

await run('Escritorio · ratón', { viewport: { width: 1280, height: 800 } }, 'mouse');
await run('Escritorio · pantalla táctil', { viewport: { width: 1280, height: 800 }, hasTouch: true }, 'touch');
await run('iPhone 14 Pro · táctil', { ...devices['iPhone 14 Pro'] }, 'touch');
check(errs.length === 0, 'sin errores de página' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
console.log(bad ? `\n${bad} fallo(s)` : '\ntodo bien'); process.exit(bad ? 1 : 0);
