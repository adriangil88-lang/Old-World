// Oráculo 2 — salvaciones (Core p.149-150 y p.142): armadura con Perforación (AP) y salvación especial, comparadas con el texto del libro:
//  • armadura: se supera si (D6 + AP negativo) ≥ valor de armadura; un 1 natural siempre falla (de cualquier tipo de salvación)
//  • especial (Ward): nunca se modifica por AP; un 1 natural siempre falla
// Se fuerzan los dados (herir con 6; luego el D6 de salvación 1..6) y se cuentan heridas sin salvar del motor.
import { R, DATA } from '../auto/behavior/engine.mjs';
import { game, cur, diceAll, dice } from '../auto/behavior/lib.mjs';
const s = game([{ type: 'state_troops', models: 20 }], [{ type: 'orc_boyz', models: 20 }], { f: ['empire', 'orcs'] });
const def = s.units.find((u) => u.type === 'orc_boyz'); cur(s);
const U = DATA.UNITS.orc_boyz, S0 = { Sv: U.Sv, ward: U.ward, T: U.T };
let n = 0, fallos = 0; const bad = (m) => { fallos++; console.log('FALLO', m); };
const run = (hitsDice, ap, ctx) => { def.models = 20; def.wounds = def.wounds ?? 1; dice(...hitsDice); return R.woundAndSave(s, def, 1, 10, ap, { noRegen: true, ...ctx }).through; };
U.T = 1;
for (const sv of [2, 3, 4, 5, 6]) for (let ap = 0; ap <= 6; ap++) for (let d = 1; d <= 6; d++) {
  U.Sv = sv; U.ward = 0;  n++;
  const hay = sv > 0, salva = hay && d !== 1 && d - ap >= sv, esp = salva ? 0 : 1;
  const got = run([6, d], ap, { noWard: true });
  if (got !== esp) bad(`armadura ${sv ? sv + '+' : 'sin'} AP-${ap} dado ${d}: libro ${esp ? 'sin salvar' : 'salvada'} motor ${got ? 'sin salvar' : 'salvada'}`);
}
U.Sv = 0;
for (const w of [2, 3, 4, 5, 6]) for (let ap = 0; ap <= 6; ap++) for (let d = 1; d <= 6; d++) {
  U.ward = w; n++;
  const esp = d !== 1 && d >= w ? 0 : 1, got = run([6, d], ap, { noArmour: true });
  if (got !== esp) bad(`especial ${w}+ AP-${ap} dado ${d}: libro ${esp ? 'sin salvar' : 'salvada'} motor ${got ? 'sin salvar' : 'salvada'}`);
}
Object.assign(U, S0);
console.log(`salvaciones: ${n} combinaciones, ${fallos} fallos`);
process.exit(fallos ? 1 : 0);
