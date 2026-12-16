// Oráculo 2 — Movimiento del Fanático (Orcos y Goblins/RH p.26 + FAQ RH 1.5.3 «Death of a Fanatic»): mueve 2D6" en línea recta; golpea a toda unidad que atraviesa (contacto de peana: círculo de 25 mm contra la huella);
// si acaba tocando una unidad sigue en la misma dirección hasta quedar sin tocar ninguna peana; si toca otro Fanático (peanas) mueren ambos.
// El oráculo calcula la distancia segmento–rectángulo de forma cerrada (0 si se cortan; si no, mínimo de esquinas al segmento y extremos al rectángulo) y compara con lo que golpea el motor.
// MUT=H: se exige un margen de 0,8" en vez del círculo de 25 mm → el motor debe discrepar.
import { R, DATA, game, U, put, cur, dice } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const RF = 12.5 / 25.4;
const ptSeg = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy; let t = L2 ? ((p.x - a.x) * dx + (p.y - a.y) * dy) / L2 : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
const ptRect = (p, r) => Math.hypot(Math.max(0, Math.abs(p.x - r.x) - r.hx), Math.max(0, Math.abs(p.y - r.y) - r.hy));
const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
const segSeg = (a, b, c, d) => { const d1 = cross(a, b, c), d2 = cross(a, b, d), d3 = cross(c, d, a), d4 = cross(c, d, b); return d1 * d2 < 0 && d3 * d4 < 0; };
const segRect = (a, b, r) => { const C = [{ x: r.x - r.hx, y: r.y - r.hy }, { x: r.x + r.hx, y: r.y - r.hy }, { x: r.x + r.hx, y: r.y + r.hy }, { x: r.x - r.hx, y: r.y + r.hy }];
  if (ptRect(a, r) === 0 || ptRect(b, r) === 0) return 0; for (let i = 0; i < 4; i++) if (segSeg(a, b, C[i], C[(i + 1) % 4])) return 0;
  return Math.min(ptRect(a, r), ptRect(b, r), ...C.map((c) => ptSeg(c, a, b))); };
const T0 = 'state_troops';
for (const [a1, a2] of [[1, 2], [3, 4], [5, 6], [2, 6], [4, 1], [6, 6]]) for (const ang of [0, Math.PI / 2, Math.PI / 4, -Math.PI / 6, Math.PI / 3]) for (let off = -4; off <= 4; off += 0.53) {
  const s = game([{ type: 'night_gobs', models: 10 }], [{ type: T0, models: 10 }], { f: ['orcs', 'empire'], phase: 'move', active: 0 });
  put(U(s, 'night_gobs', 0), 5, 5, Math.PI / 2); const t = put(U(s, T0, 1), 36, 24, -Math.PI / 2); cur(s);
  const dm = R.dims ? R.dims(t) : null; const w = DATA.UNITS[T0].baseW / 25.4, d = DATA.UNITS[T0].baseD / 25.4;
  const rect = { x: 36, y: 24, hx: (t.files * w) / 2, hy: (Math.ceil(t.models / t.files) * d) / 2 };
  const L = a1 + a2, st = { x: 36 - Math.cos(ang) * 9 - Math.sin(ang) * off, y: 24 - Math.sin(ang) * 9 + Math.cos(ang) * off };
  const en = { x: st.x + Math.cos(ang) * L, y: st.y + Math.sin(ang) * L }; if (st.x < 2 || st.y < 2 || en.x > 66 || en.y > 46 || en.x < 2 || en.y < 2 || st.x > 66) continue;
  const F = { id: 'f1', owner: 0, x: st.x, y: st.y, dead: false }; s.fanatics = [F]; s.fanSeq = 1; dice([a1, a2]); n++;
  const ev = []; try { R.fanaticMove(s, F, ang, ev); } catch (e) { bad(`excepción ${e.message}`); continue; }
  const got = ev.some((e) => /atraviesa a/.test(e.msg)), m = MUT === 'H' ? 0.8 : RF, want = segRect(st, en, rect) <= m + 1e-6 && !(MUT !== 'H' && segRect(st, en, rect) > RF + 1e-6);
  if (Math.abs(segRect(st, en, rect) - RF) < 1e-3) continue; // frontera numérica
  if (got !== want) bad(`ang ${ang.toFixed(2)} off ${off.toFixed(2)} dados ${a1}+${a2}: motor ${got ? 'golpea' : 'no golpea'}, libro ${want ? 'golpea' : 'no golpea'} (distancia ${segRect(st, en, rect).toFixed(3)}")`);
  if (!F.dead && ptRect(F, rect) <= RF - 1e-6 && ptRect(F, rect) >= 0) bad(`el Fanático acaba tocando la unidad (${ptRect(F, rect).toFixed(3)}")`);
}
console.log(`fanatico: ${n} comprobaciones, ${fallos} discrepancias`);
process.exit(fallos ? 1 : 0);
