// Oráculo 2 — Terreno y movimiento (Core p.135 «Terrain & Movement»: Difficult −1 M (mín. 1) si empieza/atraviesa/acaba en él; ≥25 % de los modelos dentro → Disrupted;
// Dangerous: igual que difícil + D6 por modelo y elemento (1 = pierde 1 Herida; 2+ sin incidente); suelo abierto no estorba).
// Expectativas calculadas del texto con geometría propia (frente de la unidad 5 modelos de 25 mm; 2 filas). MUT=D|Q|W: sin −1 M / umbral 50 % / sin heridas del peligroso → el motor debe discrepar.
import { R, DATA, game, U, put, cur, diceAll, asks } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const M = DATA.UNITS.state_troops.M, W = 25 / 25.4, FRONT = 40 - W * 2 / 2 * 1; // frente en y = 40 − 0,984 = 39,016 (unidad de 2 filas centrada en 40)
const mk = () => { const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'move', active: 0 }); const a = put(U(s, 'state_troops', 0), 36, 40, -Math.PI / 2); put(U(s, 'orc_boyz', 1), 36, 4, Math.PI / 2); return { s, a }; };
const pm = (s, a, d) => R.previewMove(s, a.id, { x: 36, y: 40 - d, face: a.face });
// 1) −1 al Movimiento al tocar terreno difícil (bosque, comprobado con terreno peligroso también)
for (const kind of ['forest', 'swamp']) for (const d of [2.5, 2.9, 3.4, 3.9]) {
  const { s, a } = mk(); s.terrain.push({ id: 't1', kind, x: 36, y: 34, w: 20, h: 4 }); cur(s); // ocupa y 32–36
  const touches = FRONT - d < 36 - 1e-6; const lim = touches && MUT !== 'D' ? M - 1 : M; const r = pm(s, a, d); n++;
  if (r.ok !== (d <= lim + 1e-6)) bad(`${kind} avance ${d}" (toca=${touches}): motor ok=${r.ok}, libro límite ${lim}"`);
}
// terreno que no se toca (más lejos que el avance) no resta
{ const { s, a } = mk(); s.terrain.push({ id: 't1', kind: 'forest', x: 36, y: 20, w: 20, h: 4 }); cur(s); n++; if (!pm(s, a, M).ok) bad('un bosque lejano reduce el movimiento'); }
// empieza dentro del difícil → también −1
{ const { s, a } = mk(); s.terrain.push({ id: 't1', kind: 'forest', x: 36, y: 40, w: 20, h: 6 }); cur(s); n++; const ok = pm(s, a, M).ok; if (ok !== (MUT === 'D')) bad(`empezar en bosque: avance ${M}" ok=${ok}, libro: no`); if (!pm(s, a, M - 1).ok) bad('empezar en bosque: avance M−1 debe ser posible'); }
// 2) Disrupted con ≥25 % de modelos dentro del difícil al acabar
const thr = MUT === 'Q' ? 0.5 : 0.25;
for (const [cols, x0] of [[1, 0], [2, 0], [3, 0], [5, 0]]) { // el bosque cubre «cols» columnas de las 5 (mitad izquierda del frente), 2 modelos por columna
  const { s, a } = mk(); const x1 = 36 - 2.5 * W - 0.5, wF = cols * W + 0.5 + 0.1; s.terrain.push({ id: 't1', kind: 'forest', x: x1 + wF / 2, y: 37, w: wF, h: 6 }); // margen 0,5" por fuera de la unidad: sin modelos «a medias» (el libro no define «dentro» para peanas a caballo del borde) cur(s); // y 34–40: abarca la unidad tras mover 1"
  const o = asks(s, (c) => R.apply(c, { t: 'move', id: U(c, 'state_troops', 0).id, x: 36, y: 39, face: a.face }), [0, 1]); n++;
  const msg = o.r.events.map((e) => e.msg).join('|'); const dis = /Alterada/.test(msg); const frac = cols * 2 / 10; const want = frac >= thr - 1e-9;
  if (dis !== want) bad(`Alterada: ${cols} columnas en difícil (${frac * 100}%): motor ${dis}, libro ${want}`);
}
// 3) Terreno peligroso: D6 por modelo; 1 = pierde una Herida (infantería de 1 H muere)
for (const [face, d, cuenta] of [['fin', 0.5, 10], ['empieza', 2.5, 10]]) for (const v of [1, 2]) {
  const { s, a } = mk(); if (face === 'fin') s.terrain.push({ id: 't1', kind: 'swamp', x: 36, y: 37, w: 30, h: 6 }); else s.terrain.push({ id: 't1', kind: 'swamp', x: 36, y: 40, w: 30, h: 6 });
  cur(s); diceAll(v); const o = asks(s, (c) => R.apply(c, { t: 'move', id: U(c, 'state_troops', 0).id, x: 36, y: 40 - d, face: a.face }), [0, 1]); n++;
  const left = U(o.s, 'state_troops', 0).models; const exp = v === 1 && MUT !== 'W' ? 10 - cuenta : 10;
  if (left !== exp && o.s.units.includes(U(o.s, 'state_troops', 0))) bad(`peligroso (${face}) dados=${v}: quedan ${left}, libro ${exp}`);
  if (left === 0 && exp !== 0 && o.s.units.some((u) => u.owner === 0 && u.models > 0)) bad(`peligroso (${face}) dados=${v}: la unidad no debía destruirse`);
}
console.log(`terreno: ${n} comprobaciones, ${fallos} discrepancias`);
process.exit(fallos ? 1 : 0);
