// Oráculo 2 — Heridas múltiples (Core p.175) y Golpe mortal (Core p.172) con el motor real (woundAndSave).
//  • Heridas múltiples (X): cada herida sin salvar se multiplica por X, pero el exceso sobre el modelo NO pasa al siguiente: la herida siguiente va al modelo ya herido hasta matarlo (simulación modelo a modelo).
//  • Golpe mortal: un 6 natural al herir en combate; el modelo de infantería o caballería no tiene salvación de armadura ni de regeneración (sí Ward) y pierde TODAS sus Heridas restantes; contra otros tipos de tropa, nada especial.
// MUT=X|K|T|R: sin tope por modelo / Golpe mortal respeta armadura / aplica a cualquier tipo de tropa / ignora también la Ward → debe discrepar el motor.
import { R, DATA, game, U, cur, diceAll } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const X = DATA.UNITS.crossbowmen; const keep = { ...X };
const mk = (o) => { Object.assign(X, keep, { T: 3, ranged: null, sr: ['closeOrder'], ...o }); const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'crossbowmen', models: 20 }], { f: ['empire', 'empire'], phase: 'combat' }); const d = U(s, 'crossbowmen', 1); cur(s); diceAll(6); return { s, d }; };
// 1) Heridas múltiples
for (const W of [1, 2, 3, 4, 5]) for (const mw of [2, 3, 6]) for (const h of [1, 2, 3, 5, 8]) {
  const { s, d } = mk({ tt: 'lightInf', W, arm: 'none', Sv: 7, ward: 0 }); const r = R.woundAndSave(s, d, h, 3, 0, { dmg: mw }); n++;
  let rem = W, lost = 0; for (let i = 0; i < h; i++) { const l = MUT === 'X' ? mw : Math.min(mw, rem); lost += l; rem -= l; if (rem <= 0) rem = W; }
  if (r.through !== lost) bad(`Heridas múltiples (${mw}) F3 vs W${W}, ${h} heridas sin salvar: motor ${r.through}, libro ${lost}`);
}
// 2) Golpe mortal
for (const [tt, applies] of [['lightInf', true], ['regInf', true], ['lightCav', true], ['monCreature', false], ['behemoth', false]]) for (const W of [1, 3]) for (const ward of [0, 4]) for (const arm of ['none', 'heavy']) {
  const { s, d } = mk({ tt, W, arm, Sv: arm === 'heavy' ? 3 : 7, ward }); const r = R.woundAndSave(s, d, 3, 3, 0, { kb: true }); n++;
  // dados todos 6: hiere, salvaciones pasan (armadura y Ward) salvo las prohibidas por el Golpe mortal
  const kbOn = applies || MUT === 'T'; const armSaves = arm === 'heavy' && !(kbOn && MUT !== 'K' ? true : false);
  const wardSaves = ward > 0 && !(kbOn && MUT === 'R');
  let lost; if (kbOn) lost = wardSaves ? 0 : (arm === 'none' || true ? 3 * W : 0); else lost = (arm === 'heavy' || ward > 0) ? 0 : 3;
  if (kbOn && arm === 'heavy' && MUT === 'K') lost = wardSaves ? 0 : 0;
  if (r.through !== lost) bad(`Golpe mortal ${tt} W${W} ward${ward} arm ${arm}: motor ${r.through}, libro ${lost}`);
}
Object.assign(X, keep);
console.log(`especial: ${n} comprobaciones, ${fallos} discrepancias`); process.exit(fallos ? 1 : 0);
