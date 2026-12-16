// Oráculo 2 — colocación de la Piedra de las Manadas (AJ Bestias p.43 + Core p.272): fuera de la zona rival, a ≥6" del centro, a ≥1" del terreno y sin pisar peanas; la IA la pone en el punto factible
// MÁS CERCANO al centro de su zona. Referencia: fuerza bruta cada 0,05" con las reglas escritas aparte. MUT=H: el motor usa la rejilla de 1" y el círculo circunscrito (versión anterior) → debe discrepar.
import * as R from '../../../app/js/rules.js';
import * as GG from '../../../app/js/geom.js';
import { game, put } from '../auto/behavior/lib3.mjs';
let n = 0, fallos = 0, sd = 31; const rnd = () => (sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const rg = (a, b) => Math.hypot(Math.max(0, Math.abs(a.x - b.x) - (a.w + b.w) / 2), Math.max(0, Math.abs(a.y - b.y) - (a.h + b.h) / 2));
for (let rep = 0; rep < 14; rep++) {
  const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 10 }], { f: ['beasts', 'orcs'], phase: 'move' });
  s.terrain = s.terrain.filter((t) => t.kind === 'deco' ? false : true).slice(0, 0);
  for (let k = 0; k < 6; k++) s.terrain.push({ id: 'T' + k, kind: 'ruin', x: 4 + rnd() * 64, y: 4 + rnd() * 40, w: 3 + rnd() * 6, h: 3 + rnd() * 6 });
  s.zones = [{ x0: 0, x1: 72, y0: 0, y1: 14 }, { x0: 0, x1: 72, y0: 34, y1: 48 }];
  const mine = s.zones[0], foe = s.zones[1]; const hs = { ...s.units[0], id: 'hsx', type: 'bm_herdstone', owner: 0, models: 1 }; s.units.push(hs);
  for (const u of s.units) if (u !== hs && u.type !== 'bm_herdstone') put(u, 10 + rnd() * 50, 14 + rnd() * 20, rnd() * 6.28);
  R.placeHerdstones(s); let H = s.terrain.find((t) => t.herd); n++;
  if (process.env.MUT === 'H' && H) { const cx0 = (mine.x0 + mine.x1) / 2, cy0 = (mine.y0 + mine.y1) / 2; const c = []; for (let y = 3; y <= 45; y++) for (let x = 3; x <= 69; x++) c.push([Math.hypot(x - cx0, y - cy0), x, y]); c.sort((p, q) => p[0] - q[0]); const okc = (x, y) => Math.hypot(x - 36, y - 24) >= 6 + 3 * Math.SQRT2 && !(Math.abs(x - 36) < 39 - 1e-9 && Math.abs(y - (foe.y0 + foe.y1) / 2) < ((foe.y1 - foe.y0) + 6) / 2 - 1e-9) && !s.terrain.some((t) => !t.herd && rg(t, { x, y, w: 6, h: 6 }) < 1); const f = c.find(([, x, y]) => okc(x, y)); if (f) H = { x: f[1], y: f[2] }; }
  if (!H) { bad(`rep ${rep}: no coloca la Piedra`); continue; }
  const ok = (x, y) => { const Q = { x, y, w: 6, h: 6 }; return x >= 3 - 1e-9 && x <= 69 + 1e-9 && y >= 3 - 1e-9 && y <= 45 + 1e-9 && rg({ x: 36, y: 24, w: 0, h: 0 }, Q) >= 6 - 1e-9 && !(Math.abs(x - 36) < (72 + 6) / 2 - 1e-9 && Math.abs(y - (foe.y0 + foe.y1) / 2) < ((foe.y1 - foe.y0) + 6) / 2 - 1e-9) && !s.terrain.some((t) => !t.herd && rg(t, Q) < 1 - 1e-9) && !s.units.some((u) => u.models > 0 && GG.polysOverlap(GG.corners(u), [{ x: x - 3, y: y - 3 }, { x: x + 3, y: y - 3 }, { x: x + 3, y: y + 3 }, { x: x - 3, y: y + 3 }], GG.CONTACT)); };
  const cx = (mine.x0 + mine.x1) / 2, cy = (mine.y0 + mine.y1) / 2;
  if (!ok(H.x, H.y)) bad(`rep ${rep}: la Piedra queda en un sitio ilegal (${H.x.toFixed(3)},${H.y.toFixed(3)})`);
  let br = null; for (let r = 0; r <= 90 && !br; r += 0.05) for (let a = 0; a < 720; a++) { const x = cx + Math.cos(a * Math.PI / 360) * r, y = cy + Math.sin(a * Math.PI / 360) * r; if (ok(x, y)) { br = { d: r }; break; } }
  const gd = Math.hypot(H.x - cx, H.y - cy); if (br && gd > br.d + 0.06) bad(`rep ${rep}: el motor la pone a ${gd.toFixed(3)}" del centro de su zona y la fuerza bruta halla un punto a ${br.d.toFixed(3)}"`);
}
console.log(`herdstone: ${n} escenarios · ${fallos} discrepancias`);
process.exit(fallos ? 1 : 0);
