// Oráculo 2 — Objetivo grande (Core p.172 + FAQ Core p.172) y línea de visión (Core p.103):
//  · «Large Targets do not benefit from partial or full cover»; una unidad traza LdV a un Objetivo grande por encima/a través de otra unidad que no sea también Objetivo grande, y viceversa;
//  · quien dispara a un Objetivo grande dispara con una fila adicional (se suma a la de «Puesto de tiro» en colina);
//  · las unidades y los modelos tapan la línea de visión; sin LdV no se puede disparar.
// MUT=R|C|L|H: sin fila extra / la cobertura aplica al grande / un Objetivo grande no tapa a otro / un grande ve a través de un grande → el motor debe discrepar.
import { R, DATA, game, U, put, cur, diceAll, asks } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
// A) tiros, cobertura (ballesteros: 20 modelos, 4 filas de 5, disparan a 12")
const disparo = (T, { forest = false, hill = false } = {}) => { const s = game([{ type: 'crossbowmen', models: 20 }], [{ type: T, models: T === 'orc_giant' ? 1 : 10 }], { f: ['empire', 'orcs'], phase: 'shoot', active: 0 });
  const u = put(U(s, 'crossbowmen', 0), 36, 30, -Math.PI / 2); u.files = 5; const e = put(U(s, T, 1), 36, 18, Math.PI / 2); if (T !== 'orc_giant') e.files = 5; s.terrain = [forest ? { kind: 'forest', x: 36, y: 18, w: 14, h: 10, id: 'f1' } : null, hill ? { kind: 'hill', x: 36, y: 31, w: 20, h: 12, id: 'h1' } : null].filter(Boolean); cur(s); diceAll(1);
  const o = asks(s, (c) => R.apply(c, { t: 'shoot', id: u.id, target: e.id }), [0, 1], () => undefined); const m = (o.r.events || []).map((x) => x.msg || x).join('|'); const g = /(\d+) tiros, (\d)\+/.exec(m); return g ? { tiros: +g[1], need: +g[2], m } : { m }; };
for (const T of ['orc_boyz', 'orc_giant']) for (const hill of [false, true]) { const r = disparo(T, { hill }); n++; const large = T === 'orc_giant'; const filas = 1 + (hill ? 1 : 0) + (large && MUT !== 'R' ? 1 : 0); const want = 5 * filas;
  if (r.tiros !== want) bad(`${T}${hill ? ' con tirador en colina' : ''}: ${r.tiros} tiros, libro ${want} (${filas} fila/s de 5)`); }
for (const T of ['orc_boyz', 'orc_giant']) { const r = disparo(T, { forest: true }), r0 = disparo(T); n++; const large = T === 'orc_giant'; const cover = large && MUT !== 'C' ? 0 : 1; // BS3 → 4+ sin cobertura; el bosque da cobertura parcial (−1)
  if (r.need - r0.need !== cover) bad(`${T} en bosque: ${r.need}+ frente a ${r0.need}+ al descubierto → cobertura ${r.need - r0.need}, libro ${cover}`); }
// B) línea de visión: tirador y objetivo = personajes de 1 modelo (más estrechos que el bloqueador), bloqueador a mitad de camino (orcos «normal» = Jefe Orco, «grande» = Bruja Troll / Gigante)
const mkL = (shooter, tgt, blk) => { const s = game([{ type: shooter, models: 1 }], [{ type: tgt, models: 1 }, { type: blk, models: blk === 'orc_boyz' ? 10 : 1 }], { f: ['orcs', 'orcs'], phase: 'shoot', active: 0 });
  const u = put(U(s, shooter, 0), 36, 40, -Math.PI / 2), e = put(U(s, tgt, 1), 36, 18, Math.PI / 2), b = U(s, blk, 1); if (blk === 'orc_boyz') b.files = 10; put(b, 36, 29, Math.PI / 2); s.terrain = []; cur(s); return { s, u, e, b }; };
const casos = [['orc_bigboss', 'orc_bigboss', 'orc_boyz', false, 'objetivo normal tras unidad normal'], ['orc_bigboss', 'troll_hag', 'orc_boyz', true, 'objetivo grande tras unidad normal'], ['orc_bigboss', 'troll_hag', 'orc_giant', false, 'objetivo grande tras otro grande'], ['orc_bigboss', 'orc_bigboss', 'orc_giant', false, 'objetivo normal tras un grande'], ['troll_hag', 'orc_bigboss', 'orc_boyz', true, 'tirador grande tras unidad normal (y viceversa)'], ['troll_hag', 'orc_bigboss', 'orc_giant', false, 'tirador grande tras otro grande']];
for (const [sh, t, b, wantC, d] of casos) { const { s, u, e, b: bb } = mkL(sh, t, b); n++; const got = !R.losBlocker(s, u, e); const want = (MUT === 'L' && d.includes('otro grande')) || (MUT === 'H' && d.includes('normal tras un grande')) ? true : wantC; if (got !== want) bad(`${d}: ${got ? 've' : 'no ve'}, libro ${want ? 've' : 'no ve'}`); }
console.log(`granobjetivo: ${n} comprobaciones, ${fallos} discrepancias`); process.exit(fallos ? 1 : 0);
