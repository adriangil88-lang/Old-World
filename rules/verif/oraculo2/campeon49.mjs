// Oráculo 49 (v1036) — CAMPEÓN COMO OBJETIVO Y «¡CUIDADO, SEÑOR!» (Core «Champions» core.txt:6600-6625 y FAQ Core p.15): si un ataque de disparo apunta a un modelo concreto (aquí, el campeón),
// cada impacto sobre él, con CINCO O MÁS modelos de tropa (sin contar el campeón) tira D6: 1 = lo recibe el campeón; 2+ = lo recibe otro modelo de la unidad. Con menos de cinco modelos de
// tropa no hay tirada y todos los impactos van al campeón. Un campeón herido muere (1 Herida) y los impactos sobrantes NO desbordan a la unidad.
// Malla: unidad de 5–12 modelos con campeón × 1–3 impactos × todas las combinaciones de resultados de «¡Cuidado, señor!» (1 o 5) con dados forzados en el orden del motor
// (tiradas de impactar → tiradas de ¡Cuidado, señor! → heridas). MUT=A..E rompen la expectativa; el motor debe discrepar.
import { R, DATA, game, U, put, cur, asks } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const sh = DATA.UNITS.crossbowmen, ob = DATA.UNITS.orc_boyz, sh0 = { BS: sh.BS, ranged: sh.ranged }, arm0 = ob.arm, sr0 = ob.sr;
ob.arm = 'none'; ob.sr = [...sr0, 'unbreakable', 'immunePsy'];
const run = (tm, hits, lo) => {
  sh.BS = 3; sh.ranged = { range: 24, s: 10, ap: 0, shots: 1, ab: 0, sr: [], pickModel: true };
  const s = game([{ type: 'crossbowmen', models: 5 }], [{ type: 'orc_boyz', models: tm, champ: true }], { f: ['empire', 'orcs'], phase: 'shoot', active: 0 });
  const a = put(U(s, 'crossbowmen', 0), 36, 40), tg = put(U(s, 'orc_boyz', 1), 36, 33, Math.PI / 2); tg.champ = true; tg.files = 5;
  globalThis.__DQ = [...Array.from({ length: 5 }, (_, i) => (i < hits ? 5 : 0)), ...lo, ...Array(12).fill(5)]; globalThis.__DF = () => 5; cur(s);
  const o = asks(s, (c) => R.apply(c, { t: 'shoot', id: U(c, 'crossbowmen', 0).id, target: U(c, 'orc_boyz', 1).id }), [0], () => 'champ');
  const t = o.s.units.find((x) => x.id === tg.id); return { models: t.models, champ: !!t.champ, ok: o.r.ok };
};
for (let tm = 5; tm <= 12; tm++) for (let h = 1; h <= 3; h++) for (let mask = 0; mask < 1 << h; mask++) {
  const lo = Array.from({ length: h }, (_, i) => (mask >> i & 1 ? 1 : 5)); const rf = tm - 1; const r = run(tm, h, rf >= 5 ? lo : []); n++; // sin ¡Cuidado, señor! no se consumen dados de esa tirada
  if (!r.ok) { bad(`n=${tm} h=${h}: el motor no disparó`); continue; }
  let hc, hu;
  if (rf >= 5 || MUT === 'D') { hc = lo.filter((x) => x === 1).length; hu = h - hc; } else { hc = h; hu = 0; }
  if (MUT === 'A') { hc = Math.min(hc, 1) ? 0 : 0; hu = h; }          // se ignora el campeón como objetivo
  if (MUT === 'B') { hu += hc > 1 ? hc - 1 : 0; }                      // los impactos sobrantes del campeón desbordan a la unidad
  const champDies = hc > 0 && MUT !== 'C'; const expModels = tm - (champDies ? 1 : 0) - hu - (MUT === 'E' ? 1 : 0);
  if (r.models !== Math.max(0, expModels) || (tm > 1 && expModels > 0 && r.champ === champDies)) bad(`n=${tm} (${rf} de tropa) ${h} impacto(s), ¡Cuidado, señor! ${lo.join('/')}: motor models=${r.models} campeón=${r.champ ? 'vivo' : 'muerto'}; libro models=${Math.max(0, expModels)} campeón=${champDies ? 'muerto' : 'vivo'}`);
}
sh.BS = sh0.BS; sh.ranged = sh0.ranged; ob.arm = arm0; ob.sr = sr0;
console.log(`Campeón objetivo y «¡Cuidado, señor!»: ${n} mallas (n 5-12 × 1-3 impactos × resultados 1/5 de la tirada).`);
console.log('LÍMITE ABIERTO: no se verifica aquí el campeón bajo plantilla ni los ataques de combate sobre el campeón (el reto/desafío de campeones del combate y «los ataques dirigidos desde contacto» exigen la secuencia de desafío), ni el «¡Cuidado, señor!» de personajes unidos (FAQ: mismo tipo de tropa) ni Gnoblar vigía (2+ modelos con repetición).');
console.log(`Oráculo 49 (Campeón objetivo): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
