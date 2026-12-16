// Oráculo 2 — Contacto de peana EXACTO (Core p.128 «Charge Move»: la unidad cargadora se mueve «hasta quedar en contacto de peana»; Core p.155-156 seguimiento/persecución).
// Expectativa del texto: tras una carga lograda las peanas se TOCAN: hueco = 0 (no 0,03" ni 0,12"). Y dos unidades a 0,05" NO están trabadas (no hay contacto).
// MUT=G: se exige un hueco de 0,03" (el valor antiguo) → el motor debe discrepar.
import { R, DATA, game, U, put, cur, dice, asks } from '../auto/behavior/lib3.mjs';
import { unitDist } from '../../../app/js/geom.js';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
for (const [A, B] of [['state_troops', 'orc_boyz'], ['orc_boyz', 'state_troops']]) for (let y = 31; y <= 40; y += 0.37) {
  const fa = (t) => { const f = DATA.UNITS[t].faction; return f === 'merc' ? 'empire' : f; };
  const s = game([{ type: A, models: 10 }], [{ type: B, models: 10 }], { f: [fa(A), fa(B)], phase: 'move', active: 0 });
  put(U(s, A, 0), 36, y, -Math.PI / 2); put(U(s, B, 1), 36, 28.85, Math.PI / 2); cur(s); dice([6, 6]);
  let o; try { o = asks(s, (c) => R.apply(c, { t: 'charge', id: U(c, A, 0).id, target: U(c, B, 1).id }), [0, 1], (nd) => (nd.title === 'Banda de guerra' ? 'n' : undefined)); } catch (e) { continue; }
  const ua = U(o.s, A, 0), ub = U(o.s, B, 1); if (!ua.chargeOK) continue; n++;
  const g = unitDist(ua, ub), want = MUT === 'G' ? 0.03 : 0; if (Math.abs(g - want) > 1e-6) bad(`${A}→${B} y=${y.toFixed(2)}: hueco tras la carga ${g} (libro: ${want})`);
}
{ const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'move', active: 0 });
  const a = put(U(s, 'state_troops', 0), 36, 36, -Math.PI / 2), b = put(U(s, 'orc_boyz', 1), 36, 28.85, Math.PI / 2); cur(s);
  const h = (u) => DATA.UNITS[u.type].baseD / 25.4; b.y = a.y - h(a) - h(b) - 0.05; n++;
  if (R.engagedWith(s, a).length) bad('a 0,05" el motor da por trabadas dos unidades que no se tocan'); b.y = a.y - h(a) - h(b); n++; if (!R.engagedWith(s, a).length && unitDist(a, b) <= 1e-6) bad('en contacto exacto el motor no las da por trabadas'); }
console.log(`contactoexacto: ${n} comprobaciones, ${fallos} discrepancias`);
process.exit(fallos ? 1 : 0);
