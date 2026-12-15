// Oráculo 2 (independiente): lee las tablas del TEXTO del reglamento (core.txt) y las compara celda a celda con el motor.
import fs from 'node:fs';
import { R, DATA } from '../auto/behavior/engine.mjs';
const L = fs.readFileSync(new URL('../../core.txt', import.meta.url), 'utf8').split('\n');
// filas del tipo "  3   2+ 3+ 4+ ..." (10 celdas, '-' = imposible) a partir de una línea ancla
function tabla(ancla, desde = 0) {
  const i = L.findIndex((l, k) => k >= desde && l.includes(ancla));
  const rows = {};
  for (let k = i; k < i + 40 && Object.keys(rows).length < 10; k++) {
    const m = /^\s*(\d{1,2})\s{2,}((?:[2-6]\+|-)(?:\s+(?:[2-6]\+|-)){9})/.exec(L[k]) || /\s(\d{1,2})\s{2,}((?:[2-6]\+|-)(?:\s+(?:[2-6]\+|-)){9})/.exec(L[k]);
    if (m && !rows[+m[1]]) rows[+m[1]] = m[2].trim().split(/\s+/).map((c) => (c === '-' ? 99 : +c[0]));
  }
  return rows;
}
const W = tabla('To Wound Chart', 4300), H = tabla('To Hit Chart', 4600);
let fallos = 0, n = 0;
const bad = (m) => { fallos++; console.log('FALLO', m); };
if (Object.keys(W).length !== 10 || Object.keys(H).length !== 10) { console.log('no se pudo leer las tablas', Object.keys(W), Object.keys(H)); process.exit(2); }
// 1) impactar cuerpo a cuerpo (fila = HA atacante, columna = HA objetivo)
for (let a = 1; a <= 10; a++) for (let d = 1; d <= 10; d++) { n++; const got = R.meleeHitNeed(a, d); if (got !== H[a][d - 1]) bad(`impactar HA${a} vs HA${d}: libro ${H[a][d - 1]}+ motor ${got}+`); }
// 2) herir: comportamiento real de woundAndSave con un defensor de Resistencia T y dados 1..6 (sin armadura/especial/regeneración)
import { game, put, cur, dice, diceAll } from '../auto/behavior/lib.mjs';
const type = 'state_troops';
const s = game([{ type, models: 20 }], [{ type: 'orc_boyz', models: 20 }], { f: ['empire', 'orcs'] });
const def = s.units.find((u) => u.type === 'orc_boyz'); cur(s);
const T0 = DATA.UNITS.orc_boyz.T;
for (let T = 1; T <= 10; T++) {
  DATA.UNITS.orc_boyz.T = T;
  for (let S = 1; S <= 10; S++) {
    const need = []; // menor tirada que hiere (99 = ninguna)
    for (let v = 1; v <= 6; v++) { def.models = 20; def.wounds = def.wounds ?? 1; diceAll(v); const r = R.woundAndSave(s, def, 1, S, 0, { noArmour: true, noWard: true, noRegen: true }); need[v] = r.through; }
    n++;
    const esp = W[S][T - 1]; let min = 99; for (let v = 2; v <= 6; v++) if (need[v] > 0) { min = v; break; }
    if (need[1] > 0) bad(`herir F${S} vs R${T}: un 1 natural hiere`);
    if (min !== esp) bad(`herir F${S} vs R${T}: libro ${esp === 99 ? 'imposible' : esp + '+'} motor ${min === 99 ? 'imposible' : min + '+'}`);
  }
}
DATA.UNITS.orc_boyz.T = T0;
console.log(`tablas: ${n} celdas comprobadas, ${fallos} fallos`);
process.exit(fallos ? 1 : 0);
