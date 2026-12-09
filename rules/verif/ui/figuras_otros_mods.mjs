// v914: figuras de otros mods (Arachnarok, Saltagarrapatos, Carruaje Negro, Engendros del Caos): se dibujan con malla propia (no procedural ni prestada). Genera shots/otros_mods_*.png
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../'), HTML = process.argv[2] || ROOT + '/dist/viejo-mundo-single.html';
fs.mkdirSync(ROOT + '/shots', { recursive: true }); let bad = 0; const ck = (c, m) => { console.log((c ? '  ok  ' : '  FALLA ') + m); if (!c) bad++; };
const CASOS = [['de', 'de', [{ type: 'de_sorceress_pegasus', models: 1 }, { type: 'de_supreme_pegasus', models: 1 }], [{ type: 'de_sorceress_pegasus', models: 1 }], 'a'], ['he', 'he', [{ type: 'he_merwyrm', models: 1 }], [{ type: 'he_merwyrm', models: 1 }], 'b'], ['vc', 'vc', [{ type: 'vc_thrall', models: 1 }], [{ type: 'vc_thrall', models: 1 }], 'c']];
const b = await chromium.launch();
for (const [f0, f1, a0, a1, tag] of CASOS) {
  const p = await (await b.newContext({ viewport: { width: 1400, height: 900 } })).newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(() => { window.__TOW_NOACK = true; window.__TOW_GL = true; try { localStorage.setItem('tow_gfx', 'alta'); } catch {} });
  await p.goto(process.env.URL || pathToFileURL(HTML).href); await p.waitForFunction(() => window.__TOW && window.__TOW.newGame, null, { timeout: 60000 });
  await p.evaluate(([f0, f1, a0, a1]) => window.__TOW.newGame({ mode: 'hot', level: 'medium', side: f0, opp: f1, limit: 1000, seed: 5, armiesBy: [a0, a1] }), [f0, f1, a0, a1]);
  await p.waitForFunction(() => window.__TOW.G && window.__TOW.G.s, null, { timeout: 60000 });
  const info = await p.evaluate(() => { const T = window.__TOW, s = T.G.s; T.G.curtain = false; const tt = document.getElementById('title'); if (tt) { tt.hidden = true; tt.style.display = 'none'; }
    for (const u of (s.pend || []).splice(0)) { u.reserved = false; u.ambushing = false; s.units.push(u); } s.ready = [true, true]; s.preDone = true; s.terrain = []; s.phase = 'move'; s.active = 0; s.turn = 2; s.round = 2;
    const mine = s.units.filter((u) => u.owner === 0); mine.forEach((u, i) => { u.x = 30 + i * 8; u.y = 36; u.face = -Math.PI / 2; }); s.units.filter((u) => u.owner === 1).forEach((u, i) => { u.x = 40; u.y = 20 + i * 6; u.face = Math.PI / 2; }); return mine.map((u) => u.type); });
  await p.evaluate(() => { const T = window.__TOW; const u = T.G.s.units.find((x) => x.owner === 0); if (u) T.selectUnit(u.id); }); for (let i = 0; i < 6; i++) { await p.evaluate(() => document.getElementById('zIn').click()); await p.waitForTimeout(250); } await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /Entendido/.test(x.textContent)); if (b) b.click(); }); await p.waitForTimeout(40000); await p.screenshot({ path: ROOT + `/shots/otros_mods_${tag}.png` });
  ck(info.length > 0 && errs.length === 0, `caso ${tag}: ${info.join(', ')} sin errores ${errs.join('|')}`); await p.close();
}
await b.close(); process.exit(bad ? 1 : 0);
