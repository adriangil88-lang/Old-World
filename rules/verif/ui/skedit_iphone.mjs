// Evidencia HR-0032: editor táctil modelo a modelo en iPhone 14 Pro (393x852@2x). Genera shots/v905/skedit.json y PNG.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
import path from 'node:path'; import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../../../');
const HTML = process.argv[2] || ROOT + '/dist/viejo-mundo-single.html', OUT = ROOT + '/shots/v905/';
const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['iPhone 14 Pro'] }); const page = await ctx.newPage();
const errors = []; page.on('pageerror', (e) => errors.push(e.message));
await page.addInitScript(() => { window.__TOW_NOACK = true; });
await page.goto(pathToFileURL(HTML).href); await page.waitForFunction(() => window.__TOW && window.__TOW.newGame, null, { timeout: 60000 });
await page.evaluate(() => window.__TOW.newGame({ mode: 'hot', level: 'medium', side: 'empire', opp: 'orcs', limit: 1000, seed: 11, armiesBy: [[{ type: 'emp_archers', models: 10, id: 'p0u0' }], [{ type: 'orc_boyz', models: 10 }]] }));
await page.waitForFunction(() => window.__TOW.G && window.__TOW.G.s, null, { timeout: 60000 });
const res = await page.evaluate(() => {
  const T = window.__TOW, s = T.G.s; T.G.curtain = false; const tt = document.getElementById('title'); if (tt) { tt.hidden = true; tt.style.display = 'none'; }
  for (const u of (s.pend || []).splice(0)) { u.reserved = false; u.ambushing = false; s.units.push(u); }
  s.ready = [true, true]; s.preDone = true; s.terrain = []; s.phase = 'move'; s.active = 0; s.turn = 2; s.round = 2;
  const a = s.units.find((u) => u.owner === 0 && u.type === 'emp_archers');
  for (const u of s.units) if (u !== a) { u.x = u.owner === 0 ? 8 : 64; u.y = 4 + (s.units.indexOf(u) % 10) * 4; }
  a.x = 36; a.y = 40; a.face = -Math.PI / 2; T.selectUnit(a.id);
  T.startSkEdit(a, 'move'); const sk = T.UI.sk; const from = sk.from.map((p) => ({ ...p }));
  const r1 = { mode: T.UI.mode.k, n: sk.pts.length, limit: sk.limit };
  T.skSetModel(0, { x: from[0].x + 1, y: from[0].y - 1 }); const r2 = { ok: sk.res.ok, reason: sk.res.reason };
  T.skSetModel(1, { x: from[1].x - 30, y: from[1].y - 30 }); const r3 = { ok: sk.res.ok, reason: sk.res.reason };
  return { mode: T.UI.mode.k, r1, r2, r3 };
});
await page.waitForTimeout(300); await page.screenshot({ path: OUT + 'skedit_move_invalido.png' });
await page.evaluate(() => { const T = window.__TOW, sk = T.UI.sk; T.skSetModel(1, { ...sk.from[1] }); });
await page.waitForTimeout(300); await page.screenshot({ path: OUT + 'skedit_move_valido.png' });
const fin = await page.evaluate(() => { const T = window.__TOW, m = T.UI.mode, sk = T.UI.sk, u = T.G.s.units.find((x) => x.id === m.id);
  const r = T.dispatch({ t: 'move', id: m.id, x: 0, y: 0, face: u.face, mp: sk.pts.map((p) => ({ x: p.x, y: p.y })), march: false }); return { r: !!(r && r.ok), mp: Array.isArray(u.mp) || !!(r && r.ok), msg: r && r.msg }; });
await page.waitForTimeout(300); await page.screenshot({ path: OUT + 'skedit_tras_mover.png' });
fs.writeFileSync(OUT + 'skedit.json', JSON.stringify({ res, fin, errors }, null, 1)); console.log(JSON.stringify({ res, fin, errors }));
await b.close();
