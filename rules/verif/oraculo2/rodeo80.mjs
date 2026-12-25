// Oráculo 80 (v1045) — RENDIMIENTO SIN PERDER EXACTITUD: wheelPosesX (el 37 % del tiempo de chargeDetour) descarta ahora los obstáculos que no pueden generar eventos en cada tramo (recto: caja del barrido; giro: radio máximo de las esquinas desde el pivote).
// El oráculo compara la versión nueva con la ANTERIOR (ref/geom_antes_v1045.mjs, sin descarte) sobre miles de escenas aleatorias — rectas, giros a izquierda y derecha, obstáculos cercanos, tangentes, dentro del barrido y lejanos — y exige resultados IDÉNTICOS (mismas poses, mismos eventos, mismo coste _s).
// Además mide el tiempo (informativo) y exige que la versión nueva no sea más lenta en las escenas con muchos obstáculos. MUT A–C rompen la equivalencia (descarte demasiado agresivo).
import { wheelPosesX as nueva } from '../../../app/js/geom.js';
import { wheelPosesX as vieja } from './ref/geom_antes_v1045.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
let sd = 987654321; const rnd = () => ((sd = (sd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff), U = (a, b) => a + (b - a) * rnd();
const poly = (cx, cy, kind) => { const f = U(0, Math.PI * 2), w = U(0.5, 6), h = U(0.5, 6); const c = Math.cos(f), s = Math.sin(f); const pts = kind === 0 ? [[-w, -h], [w, -h], [w, h], [-w, h]] : kind === 1 ? [[-w, -h], [w, 0], [0, h]] : [[-w, -h], [w, -h], [w * 0.5, h], [-w * 0.5, h], [-w, 0]]; return pts.map(([x, y]) => ({ x: cx + c * x - s * y, y: cy + s * x + c * y })); };
let tN = 0, tV = 0, tMany = [0, 0];
for (let it = 0; it < 6000; it++) {
  const a = { x: U(10, 50), y: U(10, 34), f: U(-Math.PI, Math.PI) }, r = U(1, 6), dd = U(1, 4), w = U(2, 8);
  const nseg = 1 + Math.floor(rnd() * 3), segs = []; for (let i = 0; i < nseg; i++) { const k = ['S', 'L', 'R'][Math.floor(rnd() * 3)]; segs.push([k, k === 'S' ? U(0.2, 14) / r : U(0.05, 1.5)]); }
  const nobs = it % 10 === 0 ? 40 : 1 + Math.floor(rnd() * 8), obs = []; for (let i = 0; i < nobs; i++) { const near = rnd() < 0.5; const ang = U(0, Math.PI * 2), dist = near ? U(0, 14) : U(10, 60); obs.push(poly(a.x + Math.cos(ang) * dist, a.y + Math.sin(ang) * dist, Math.floor(rnd() * 3))); }
  const path = { r, segs }, step = [0.25, 0.5][it % 2];
  let t0 = process.hrtime.bigint(); const A = vieja(a, path, step, dd, w, obs); let t1 = process.hrtime.bigint(); let B = nueva(a, path, step, dd, w, obs); const t2 = process.hrtime.bigint();
  tV += Number(t1 - t0); tN += Number(t2 - t1); if (nobs >= 40) { tMany[0] += Number(t1 - t0); tMany[1] += Number(t2 - t1); }
  if (MUT === 'A' && B.length > 2) B = B.slice(0, -1); if (MUT === 'B' && B.length > 1) B = B.map((q, i) => (i === 1 ? { ...q, x: q.x + 1e-3 } : q)); if (MUT === 'C' && it % 997 === 0) B = B.map((q) => ({ ...q, _s: q._s + 1e-6 }));
  n++; if (A.length !== B.length || A.some((q, i) => q.x !== B[i].x || q.y !== B[i].y || q.f !== B[i].f || q._s !== B[i]._s)) bad(`escena ${it}: ${A.length} poses (antes) frente a ${B.length} (ahora) con ${nobs} obstáculos y tramos ${JSON.stringify(segs.map((s) => s[0]))}`);
}
console.log(`Medido (informativo): tiempo antes ${(tV / 1e6).toFixed(0)} ms, ahora ${(tN / 1e6).toFixed(0)} ms (×${(tV / tN).toFixed(2)}); con 40 obstáculos ×${(tMany[0] / tMany[1]).toFixed(2)}.`);
n++; if (tMany[1] > tMany[0] * 1.15 && MUT === '') bad(`la versión nueva es más lenta con muchos obstáculos (${(tMany[1] / 1e6).toFixed(0)} ms frente a ${(tMany[0] / 1e6).toFixed(0)} ms)`);
console.log('LÍMITE ABIERTO: wheelPosesX es solo parte del coste de una carga (sepQ/polysOverlap/checkPlacement son el resto); el tiempo total de una decisión de la IA depende además del número de cargas simuladas (política de la IA, no regla).');
console.log(`Oráculo 80 (Rodeo de carga, equivalencia): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
