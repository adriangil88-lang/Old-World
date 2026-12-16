// Oráculo 2 — Giro de ala (Core p.124): el barrido de la huella rígida al girar sobre una esquina delantera / avanzar no puede dejar ningún solape sin comprobar.
// Referencia independiente: barrido DENSO (paso 2e-5 rad ≈ 0,002" a 15") de la huella contra un obstáculo de 20 mm (el menor del juego, 0,79"), solape medido por penetración SAT propia.
// Exigencia: si el barrido denso encuentra penetración > 1e-3", alguna pose de wheelPosesX debe solapar. MUT=I usa el muestreo antiguo (cada 0,1") y MUT=J uno grueso (1,5"): el oráculo debe detectar J.
import * as G from '../../../app/js/geom.js';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0, perdidosAntiguo = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
let sd = 12345; const rnd = () => (sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296;
const rectOf = (F, dd, w) => { const c = Math.cos(F.f), sn = Math.sin(F.f), cx = F.x - c * dd / 2, cy = F.y - sn * dd / 2; return [[dd / 2, -w / 2], [dd / 2, w / 2], [-dd / 2, w / 2], [-dd / 2, -w / 2]].map(([f, l]) => ({ x: cx + c * f - sn * l, y: cy + sn * f + c * l })); };
const pen = (A, B) => { let m = Infinity; for (const P of [A, B]) for (let i = 0; i < P.length; i++) { const e = { x: P[(i + 1) % P.length].x - P[i].x, y: P[(i + 1) % P.length].y - P[i].y }, L = Math.hypot(e.x, e.y), nx = -e.y / L, ny = e.x / L; const pa = A.map((p) => p.x * nx + p.y * ny), pb = B.map((p) => p.x * nx + p.y * ny); m = Math.min(m, Math.min(Math.max(...pa) - Math.min(...pb), Math.max(...pb) - Math.min(...pa))); } return m; };
const sq = (x, y, a, s) => [[-s, -s], [s, -s], [s, s], [-s, s]].map(([u, v]) => ({ x: x + Math.cos(a) * u - Math.sin(a) * v, y: y + Math.sin(a) * u + Math.cos(a) * v }));
const PATHS = [['L', 0.9], ['R', 1.1], ['L', 0.35]].map((s) => [s]).concat([[['S', 1.2], ['R', 0.7]], [['L', 0.6], ['S', 0.8], ['R', 0.5]]]);
for (const segs of PATHS) for (const w of [4, 5, 10, 12]) for (const dd of [1, 3, 6]) for (let rep = 0; rep < 6; rep++) {
  const r = w / 2, a = { x: 20, y: 20, f: 0 }, path = { r, segs };
  const wpIn = MUT === 'I' ? G.wheelPoses(a, path, 0.1) : MUT === 'J' ? G.wheelPoses(a, path, 1.5) : null;
  // obstáculo pegado al borde exterior del barrido: se coloca sobre una pose del camino, rozando la esquina exterior
  const base = G.wheelPoses(a, path, 0.25), P = base[1 + Math.floor(rnd() * (base.length - 1))], Rc = rectOf(P, dd, w);
  const ci = rnd() < 0.5 ? 1 : 0, corner = Rc[ci], Pn = base[Math.min(base.length - 1, base.indexOf(P) + 1)], Pp = base[Math.max(0, base.indexOf(P) - 1)], c1 = rectOf(Pn, dd, w)[ci], c0 = rectOf(Pp, dd, w)[ci];
  let tx = c1.x - c0.x, ty = c1.y - c0.y; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl; let dx = -ty, dy = tx; const cc = { x: (Rc[0].x + Rc[2].x) / 2, y: (Rc[0].y + Rc[2].y) / 2 }; if ((corner.x - cc.x) * dx + (corner.y - cc.y) * dy < 0) { dx = -dx; dy = -dy; }
  const s = 0.395, pd = 3e-5 + rnd() * 4e-4, off = (rnd() - 0.5) * 0.4, ox = corner.x + dx * (s - pd) + tx * off, oy = corner.y + dy * (s - pd) + ty * off, O = sq(ox, oy, Math.atan2(dy, dx), s);
  // barrido denso
  let densoPen = -Infinity, cur = { ...a };
  for (const [k, v] of path.segs) { const N = Math.ceil(v * (k === 'S' ? r : (r + Math.hypot(dd, w))) / 0.001); for (let i = 0; i <= N; i++) { const F = G.wpSimX(cur, k, v * i / N, r); densoPen = Math.max(densoPen, pen(rectOf(F, dd, w), O)); } cur = G.wpSimX(cur, k, v, r); }
  if (densoPen <= 2e-5) continue; n++;
  const poses = wpIn || G.wheelPosesX(a, path, 0.1, dd, w, [O]);
  const exact = Math.max(...poses.map((F) => pen(rectOf(F, dd, w), O)));
  if (!(exact > 1e-9)) { if (MUT === 'I') perdidosAntiguo++; bad(`${JSON.stringify(segs)} w${w} dd${dd}: barrido denso penetra ${densoPen.toFixed(4)}" y el motor no ve solape`); }
}
console.log(`giroala: ${n} comprobaciones, ${fallos} discrepancias`);
process.exit(fallos ? 1 : 0);
