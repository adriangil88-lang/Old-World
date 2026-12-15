// Oráculo 2 — Trofeos de guerra y Portaestandarte de batalla (Core p.200 «Trophies Of War», p.286 «Trophies of War»):
//  • el estandarte de una unidad destruida en combate por una unidad enemiga (o alcanzada al huir) se captura: +50 PV; si la unidad cae por cualquier otro medio (disparos…) NO se captura
//  • el Portaestandarte de batalla enemigo muerto, huido o huyendo: +50 PV
import { R, DATA } from '../auto/behavior/engine.mjs';
import { game, U, put, cur, dice, diceAll, msgs, engage, charged, fight } from '../auto/behavior/lib3.mjs';
let n = 0, fallos = 0; const bad = (m) => { fallos++; if (fallos < 30) console.log('FALLO', m); };
const eq = (m, esp, got) => { n++; if (esp !== got) bad(`${m}: libro ${esp} motor ${got}`); };
const pts = (u) => R.unitPts({ ...u, models: u.startModels });
// 1. Destruida en combate
for (const std of [true, false]) {
  const s = game([{ type: 'state_troops', models: 20 }], [{ type: 'orc_boyz', models: 2, std }], { f: ['empire', 'orcs'] }); const a = U(s, 'state_troops'), d = U(s, 'orc_boyz'); d.startModels = 2; engage(s, a, d, 'front'); charged(s, a, d); cur(s); diceAll(6);
  const antes = R.scoreVP(s, 0); fight(s);
  const muerta = d.models <= 0; if (!muerta) { bad('la unidad no quedó destruida en el escenario'); continue; }
  eq(`destruida en combate (estandarte ${std})`, pts(d) + (std ? 50 : 0), R.scoreVP(s, 0));
}
// 2. Destruida por disparos: no se captura el estandarte
{ const s = game([{ type: 'crossbowmen', models: 20 }], [{ type: 'orc_boyz', models: 1, std: true }], { f: ['empire', 'orcs'], phase: 'shoot' }); const a = put(U(s, 'crossbowmen'), 36, 40), d = put(U(s, 'orc_boyz'), 36, 33, Math.PI / 2); d.startModels = 1; d.models = 1; a.ranged = a.ranged; cur(s); diceAll(6);
  DATA.UNITS.state_troops; const sh = R.apply(s, { t: 'shoot', id: a.id, target: d.id });
  if (d.models > 0) bad('los disparos no destruyeron la unidad del escenario (el escenario no prueba nada)'); else eq('destruida por disparos: sin trofeo', pts(d), R.scoreVP(s, 0)); }
// 3. Portaestandarte de batalla
for (const [nom, set, extra] of [['vivo', () => {}, 0], ['muerto', (c) => { c.models = 0; }, 50], ['huyendo', (c) => { c.fleeing = true; }, 50]]) {
  const s = game([{ type: 'state_troops', models: 20 }], [{ type: 'state_troops', models: 20 }, { type: 'empire_general', models: 1 }], { f: ['empire', 'empire'] }); const c = s.units.find((u) => u.owner === 1 && u.type === 'empire_general'); c.std = true; c.fleeing = false; c.models = 1; set(c); cur(s);
  const base = c.models <= 0 ? pts(c) : c.fleeing ? Math.ceil(pts(c) / 2) : 0; const gen = c.models <= 0 || c.fleeing ? 100 : 0; // el General de este escenario además da «El Rey ha muerto»
  eq(`Portaestandarte de batalla ${nom}`, base + gen + extra, R.scoreVP(s, 0));
}
console.log(`Trofeos y Portaestandarte: ${n} comprobaciones, ${fallos} fallos`);
if (fallos || n < 5) process.exit(1);
