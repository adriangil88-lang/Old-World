// Oráculo 2 — Regeneración y sus excepciones (Core p.176 «Regeneration Saves»; p.169 «Flammable»: sin Regeneración contra ataques Flamígeros; p.180 «Warp-spawned»: sin Regeneración contra ataques Mágicos).
// Dados forzados a 6: hiere y la Regeneración (4+) siempre se supera salvo que la regla lo prohíba → heridas que pasan = 3 si prohibida, 0 si no.
// MUT=F|W: ignora Flammable / ignora Warp-spawned → debe discrepar el motor.
import { R, DATA, game, U, cur, diceAll } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const X = DATA.UNITS.crossbowmen, keep = { ...X };
for (const flam of [false, true]) for (const warp of [false, true]) for (const fl of [false, true]) for (const mg of [false, true]) {
  Object.assign(X, keep, { tt: 'monInf', W: 3, T: 3, arm: 'none', Sv: 7, ward: 0, regen: 4, ranged: null, sr: ['closeOrder', 'regen', ...(flam ? ['flammable'] : []), ...(warp ? ['warpSpawned'] : [])] });
  const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'crossbowmen', models: 10 }], { f: ['empire', 'empire'], phase: 'combat' }); const d = U(s, 'crossbowmen', 1); cur(s); diceAll(6);
  const r = R.woundAndSave(s, d, 3, 3, 0, { flaming: fl, magical: mg }); n++;
  const blocked = (fl && flam && MUT !== 'F') || (mg && warp && MUT !== 'W'); const want = blocked ? 3 : 0;
  if (r.through !== want) bad(`Regeneración: flammable=${flam} warp=${warp} ataque flamígero=${fl} mágico=${mg}: motor ${r.through}, libro ${want}`);
}
Object.assign(X, keep);
console.log(`regeneracion: ${n} comprobaciones, ${fallos} discrepancias`); process.exit(fallos ? 1 : 0);
