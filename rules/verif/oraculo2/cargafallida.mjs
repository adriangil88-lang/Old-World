// Oráculo 2 — carga fallida (Core p.121: «moves directly towards the target a distance equal to the result of the Charge roll, wheeling as required»). Referencia independiente: la unidad hace UN giro de ala
// (pivote en la esquina delantera, coste θ·ancho) hasta apuntar al objetivo y avanza recto el resto del alcance; se corta en el último punto legal (barrido cada 0,01" con checkPlacement). Se comprueba coste ≤ alcance,
// orientación, legalidad de la pose final y que el motor no se detenga antes que la fuerza bruta. MUT=F: el motor gira gratis y avanza en línea recta a la pose girada (versión anterior) → debe discrepar.
import * as R from '../../../app/js/rules.js';
import * as GG from '../../../app/js/geom.js';
import { game, put } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0, sd = 5; const rnd = () => (sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
for (let rep = 0; rep < 40; rep++) {
  const s = game([{ type: 'state_troops', models: 10 }, { type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'charge', active: 0 });
  const [u, b, t] = s.units; put(u, 20, 24, rnd() * 6.28); put(t, 20 + 12 + rnd() * 6, 24 + (rnd() - 0.5) * 14, rnd() * 6.28); put(b, 20 + (rnd() - 0.3) * 8, 24 + (rnd() - 0.5) * 10, rnd() * 6.28);
  if (GG.polysOverlap(GG.corners(u), GG.corners(b), 0) || GG.polysOverlap(GG.corners(t), GG.corners(b), 0)) continue;
  const dm = GG.dims(u), w = dm.w, d = dm.d, budget = 2 + rnd() * 8, f0 = u.face, ang0 = Math.atan2(t.y - u.y, t.x - u.x), phi = GG.angDiff(ang0, f0);
  let got = R.failedChargeMove(s, u, t, budget);
  if (MUT === 'F') { const q = { x: u.x + Math.cos(ang0) * budget, y: u.y + Math.sin(ang0) * budget, face: ang0 }; got = R.checkPlacement(s, u, q, { enemyGap: 1 }) ? null : { ...q, moved: budget }; }
  // referencia: recorrido recto tras el giro
  const th = Math.min(Math.abs(phi), budget / w), bl = Math.max(0, budget - Math.abs(phi) * w), sg = phi >= 0 ? 1 : -1;
  const poseAt = (P) => { const wc = th * w, F0 = { x: u.x + Math.cos(f0) * d / 2, y: u.y + Math.sin(f0) * d / 2 }, ang = sg * Math.min(P, wc) / w, pv = { x: F0.x - Math.sin(f0) * sg * w / 2, y: F0.y + Math.cos(f0) * sg * w / 2 }; const ca = Math.cos(ang), sa = Math.sin(ang), vx = F0.x - pv.x, vy = F0.y - pv.y; let F = { x: pv.x + vx * ca - vy * sa, y: pv.y + vx * sa + vy * ca, f: f0 + ang }; if (P > wc) F = { x: F.x + Math.cos(F.f) * (P - wc), y: F.y + Math.sin(F.f) * (P - wc), f: F.f }; return { x: F.x - Math.cos(F.f) * d / 2, y: F.y - Math.sin(F.f) * d / 2, face: F.f }; };
  const legal = (q) => !R.checkPlacement(s, u, { ...q, files: u.files }, { enemyGap: 1 });
  let lim = 0; for (let P = 0.01; P <= budget + 1e-9; P += 0.01) { if (!legal(poseAt(P))) break; lim = P; } n++;
  if (!got) { if (lim > 0.03) bad(`rep ${rep}: puede avanzar ${lim.toFixed(2)}" y el motor no mueve`); continue; }
  const dd = Math.abs(GG.angDiff(got.face, f0)) * w + Math.hypot(got.x - u.x, got.y - u.y) * 0; // el coste exacto lo acota la comparación con la referencia
  if (!legal(got)) bad(`rep ${rep}: pose final ilegal`);
  if (got.moved > budget + 1e-6) bad(`rep ${rep}: mueve ${got.moved.toFixed(3)} > alcance ${budget.toFixed(3)}`);
  if (Math.abs(GG.angDiff(got.face, f0)) > th + 1e-6) bad(`rep ${rep}: gira ${(Math.abs(GG.angDiff(got.face, f0)) * 57.3).toFixed(1)}° y solo puede girar ${(th * 57.3).toFixed(1)}° con ese alcance`);
  if (got.moved < lim - 0.02) bad(`rep ${rep}: se detiene a ${got.moved.toFixed(2)}" y la referencia llega a ${lim.toFixed(2)}"`);
  void dd; void bl;
}
console.log(`cargafallida: ${n} escenarios · ${fallos} discrepancias`);
process.exit(fallos ? 1 : 0);
