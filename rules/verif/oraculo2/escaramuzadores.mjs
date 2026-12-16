// Oráculo 2 — Coherencia de Escaramuzadores (Core p.184 «1" Apart / Coherency» + FAQ p.13/p.185):
//  · todo modelo a ≤ 1" de otro de su unidad (distancia entre peanas) y un solo grupo contiguo;
//  · al retirar bajas NO se puede quitar un modelo si eso rompe la coherencia: se quita otro;
//  · ataque dirigido (campeón): ese modelo cae aunque rompa la coherencia, y otro modelo que pudiera retirarse como baja ocupa su sitio.
// MUT=G|Q|C: umbral de 1,3" / quedan más modelos de los debidos / el campeón se retira rompiendo la coherencia → el motor debe discrepar.
import { R, DATA, game, U, put, cur } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const K = 'emp_archers', mk = (m) => { const s = game([{ type: K, models: m }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'move', active: 0 }); const u = put(U(s, K, 0), 36, 30, 0); put(U(s, 'orc_boyz', 1), 36, 8, Math.PI / 2); cur(s); return { s, u }; };
const W = 25 / 25.4, gap = (a, b) => Math.hypot(Math.max(0, Math.abs(a.x - b.x) - W), Math.max(0, Math.abs(a.y - b.y) - W)); // peanas cuadradas de 25 mm alineadas con los ejes (face 0)
const comps = (pts, lim) => { const par = pts.map((_, i) => i), f = (i) => (par[i] === i ? i : (par[i] = f(par[i]))); for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) if (gap(pts[i], pts[j]) <= lim) par[f(i)] = f(j); return new Set(pts.map((_, i) => f(i))).size; };
// seeded rng
let seed = 12345; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
// A) coherencia: ¿un solo grupo con cada modelo a ≤ 1" de otro?
for (let t = 0; t < 3000; t++) { const m = 5 + Math.floor(rnd() * 5), pts = []; for (let i = 0; i < m; i++) pts.push({ x: 32 + rnd() * 5, y: 29 + rnd() * 3.5 });
  if (pts.some((p, i) => pts.some((q, j) => j !== i && gap(p, q) < 0.001 && Math.abs(p.x - q.x) < W && Math.abs(p.y - q.y) < W))) continue; // solapadas: no válido
  const nearT = pts.some((p, i) => pts.some((q, j) => j > i && Math.abs(gap(p, q) - 1) < 0.03)); if (nearT) continue;
  const { s, u } = mk(m); n++; const want = comps(pts, MUT === 'G' ? 1.3 : 1) === 1, got = R.skCoherent(u, pts); if (want !== got) bad(`coherencia con ${m} modelos: motor ${got}, libro ${want} (${pts.map((p) => `(${p.x.toFixed(2)},${p.y.toFixed(2)})`).join(' ')})`); }
// B) bajas: nunca se rompe la coherencia, se quitan exactamente las bajas y los demás no se mueven
const shapes = { cadena: (i) => ({ x: 28 + i * 1.7, y: 30 }), 'cruz': (i) => (i < 4 ? { x: 30 + i * 1.7, y: 30 } : { x: 32.55 + (i % 2) * 0.3, y: 30 + (i - 3) * 1.7 }), anillo: (i) => ({ x: 36 + 2.5 * Math.cos(i * Math.PI / 4), y: 30 + 2.5 * Math.sin(i * Math.PI / 4) }) };
for (const [nm, f] of Object.entries(shapes)) { const pts0 = [...Array(8).keys()].map(f); { const { u } = mk(8); if (!R.skCoherent(u, pts0)) { console.log('forma incoherente (preparación):', nm); continue; } }
  for (let k = 1; k <= 5; k++) { const { s, u } = mk(8); R.skSetPts(u, pts0.map((p) => ({ ...p }))); const antes = R.modelPts(u); s.units.forEach((x) => { x._z = 0; }); u.models = 8; cur(s); R.skCasualties(s, u, 8, 8 - k, [], true); n++;
    const q = u.mp ? R.modelPts(u) : [];
    if (u.models !== 8 - k + (MUT === 'Q' ? 1 : 0)) bad(`${nm}: tras ${k} bajas quedan ${u.models}, libro ${8 - k + (MUT === 'Q' ? 1 : 0)}`);
    if (q.length > 1 && comps(q, 1) !== 1) bad(`${nm}: tras ${k} bajas la unidad ha perdido la coherencia (${comps(q, 1)} grupos)`);
    for (const p of q) if (!antes.some((a) => Math.hypot(a.x - p.x, a.y - p.y) < 0.02)) { bad(`${nm}: un superviviente se ha movido al retirar bajas`); break; } } }
// C) ataque dirigido al campeón en un modelo-puente: cae el campeón (modelo apuntado) pero otro modelo lo sustituye para mantener la coherencia
{ const pts0 = [...Array(8).keys()].map(shapes.cadena); const { s, u } = mk(8); u.champ = true; R.skSetPts(u, pts0.map((p) => ({ ...p }))); u.skCh = 3; u._tgtCh = true; cur(s); R.skCasualties(s, u, 8, 7, [], true); n++;
  const q = R.modelPts(u); if (u.models !== 7) bad(`campeón-puente: quedan ${u.models}, libro 7`); const cnt = comps(q, 1); if (MUT === 'C' ? cnt === 1 : cnt !== 1) bad(`campeón-puente: ${cnt} grupos tras el ataque dirigido (libro: 1, otro modelo sustituye al campeón)`); }
console.log(`escaramuzadores: ${n} comprobaciones, ${fallos} discrepancias`); process.exit(fallos ? 1 : 0);
