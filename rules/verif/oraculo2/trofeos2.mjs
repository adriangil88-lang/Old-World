// Oráculo 2 — Trofeo de guerra por ALCANZAR a una unidad en huida (Core p.200 «Trophies Of War»: «If a fleeing unit is run down by an enemy unit, or if a unit is destroyed in combat by an enemy unit, its standard is claimed as a trophy… if a unit is destroyed by any means other than being run down whilst fleeing or being destroyed in combat, its banner is not claimed»)
//  • Carga contra una unidad en huida (la alcanza y aniquila) y contacto accidental con una unidad en huida durante una carga: +50 PV si lleva estandarte
//  • Huir fuera de la mesa, o morir al disparo / por magia siendo una unidad en huida: NO se captura (no es «run down»)
import { R, DATA } from '../auto/behavior/engine.mjs';
import { game, U, put, cur, dice, diceAll, msgs } from '../auto/behavior/lib3.mjs';
let n = 0, fallos = 0; const bad = (m) => { fallos++; if (fallos < 30) console.log('FALLO', m); };
const eq = (m, esp, got) => { n++; if (esp !== got) bad(`${m}: libro ${esp} motor ${got}`); };
const pts = (u) => R.unitPts({ ...u, models: u.startModels });
// 1. Carga que alcanza a la unidad que huye
for (const std of [true, false]) for (const mod of [10, 14]) {
  const s = game([{ type: 'state_troops', models: 20 }], [{ type: 'orc_boyz', models: mod, std }], { f: ['empire', 'orcs'], phase: 'move' });
  const a = put(U(s, 'state_troops', 0), 36, 40), t = put(U(s, 'orc_boyz', 1), 36, 32, Math.PI / 2); t.fleeing = true; cur(s); dice(1, 1, 6, 6); diceAll(3);
  R.apply(s, { t: 'charge', id: a.id, target: t.id });
  if (t.models > 0) { bad('la carga no alcanzó a la unidad en huida'); continue; }
  eq(`carga alcanza a huida (estandarte ${std}, ${mod} modelos)`, pts(t) + (std ? 50 : 0), R.scoreVP(s, 0));
}
// 2. Contacto accidental con una unidad en huida durante una carga contra otra
for (const std of [true, false]) {
  const s = game([{ type: 'state_troops', models: 20 }], [{ type: 'orc_boyz', models: 10 }, { type: 'orc_boyz', models: 10, std }], { f: ['empire', 'orcs'], phase: 'move' });
  const a = put(U(s, 'state_troops', 0), 36, 46), [t, b] = s.units.filter((u) => u.owner === 1);
  put(t, 36, 33, Math.PI / 2); put(b, 37, 40, Math.PI / 2); b.fleeing = true; cur(s); dice(6, 6, 6, 6); diceAll(3);
  R.apply(s, { t: 'charge', id: a.id, target: t.id });
  if (b.models > 0) { bad('el contacto accidental no aniquiló a la unidad en huida'); continue; }
  eq(`contacto accidental con unidad en huida (estandarte ${std})`, pts(b) + (std ? 50 : 0), R.scoreVP(s, 0) - (t.models > 0 ? 0 : pts(t)));
}
// 2b. Persecución que alcanza a OTRA unidad en huida («Catching The Curs!», Core p.156): la aniquila exactamente como una carga → trofeo
for (const std of [true, false]) {
  const s = game([{ type: 'state_troops', models: 20 }], [{ type: 'orc_boyz', models: 10, std }], { f: ['empire', 'orcs'], phase: 'combat' });
  const a = put(U(s, 'state_troops', 0), 36, 40), b = put(U(s, 'orc_boyz', 1), 36, 28, Math.PI / 2); b.fleeing = true; cur(s); diceAll(6);
  R.movePursuer(s, a, -Math.PI / 2, 12);
  if (b.models > 0) { bad('la persecución no alcanzó a la unidad en huida'); continue; }
  eq(`persecución alcanza a otra unidad en huida (estandarte ${std})`, pts(b) + (std ? 50 : 0), R.scoreVP(s, 0));
}
// 3. Huye fuera de la mesa: sin trofeo
for (const std of [true, false]) {
  const s = game([{ type: 'state_troops', models: 20 }], [{ type: 'orc_boyz', models: 10, std }], { f: ['empire', 'orcs'], phase: 'move' });
  const t = put(U(s, 'orc_boyz', 1), 36, 3, -Math.PI / 2); t.fleeing = true; cur(s); const ev = []; R.pushAway(s, t, -Math.PI / 2, 12, ev);
  if (t.models > 0) { bad('la unidad no salió de la mesa'); continue; }
  eq(`huye fuera de la mesa (estandarte ${std}): sin trofeo`, pts(t), R.scoreVP(s, 0));
}
// 4. Unidad en huida muerta a disparos: sin trofeo
{ const s = game([{ type: 'crossbowmen', models: 20 }], [{ type: 'orc_boyz', models: 1, std: true }], { f: ['empire', 'orcs'], phase: 'shoot' }); const a = put(U(s, 'crossbowmen', 0), 36, 40), d = put(U(s, 'orc_boyz', 1), 36, 33, Math.PI / 2); d.fleeing = true; d.startModels = 1; cur(s); diceAll(6);
  R.apply(s, { t: 'shoot', id: a.id, target: d.id }); if (d.models > 0) bad('los disparos no acabaron con la unidad'); else eq('unidad en huida muerta a disparos: sin trofeo', pts(d), R.scoreVP(s, 0)); }
console.log(`Trofeo por alcanzar a una unidad en huida: ${n} comprobaciones, ${fallos} fallos`);
if (fallos || n < 10) process.exit(1);
