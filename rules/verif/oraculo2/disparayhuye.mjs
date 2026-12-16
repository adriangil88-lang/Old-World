// Oráculo 2 — Fire & Flee (Core p.168 «Fire & Flee» + FAQ Core p.168): reacción a la carga de una unidad con la regla y armada con proyectiles: dispara como «Defender y disparar» y huye;
// «al tirar la huida tira dos D6 y descarta el menor» (el resultado es UN dado: el mayor); si la distancia a la unidad cargadora es MENOR que su Movimiento solo puede Aguantar o Huir.
// MUT=O|S: ofrece Disparar y huir con hueco < M / la huida suma los dos dados → el motor debe discrepar.
import { R, DATA, game, U, put, cur, diceAll, asks } from '../auto/behavior/lib3.mjs';
import { unitDist } from '../../../app/js/geom.js';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const T = 'pistoliers', C = 'orc_boyz', Mc = DATA.UNITS[C].M;
for (let gap0 = 2.5; gap0 <= 9; gap0 += 0.5) for (const v of [2, 3, 5]) {
  const s = game([{ type: C, models: 10 }], [{ type: T, models: 5 }], { f: ['orcs', 'empire'], phase: 'move', active: 0 });
  const a = put(U(s, C, 0), 36, 20, -Math.PI / 2), e = put(U(s, T, 1), 36, 8, Math.PI / 2); cur(s); for (let k = 0; k < 60 && Math.abs(unitDist(a, e) - gap0) > 0.01; k++) e.y -= (gap0 - unitDist(a, e)); const gap = unitDist(a, e); diceAll(v); const y0 = e.y;
  let offered = null; const o = asks(s, (c) => R.apply(c, { t: 'charge', id: U(c, C, 0).id, target: U(c, T, 1).id }), [0, 1], (nd) => { if (nd.title === 'Banda de guerra' || nd.title === 'Zancada veloz') return 'n'; if (/Reacci/.test(nd.title)) { offered = nd.opts.map((x) => x[0]); return nd.opts.some((x) => x[0] === 'fireflee') ? 'fireflee' : 'flee'; } return undefined; }); n++;
  if (offered === null || Math.abs(gap - Mc) < 0.03) continue; const can = offered.includes('fireflee'), want = (MUT === 'O' ? true : gap >= Mc - 1e-9);
  if (can !== want) { bad(`hueco ${gap.toFixed(2)}" (M cargador ${Mc}"): Disparar y huir ofrecido=${can}, libro ${want}`); continue; }
  const ut = U(o.s, T, 1); if (!can || !ut || ut.models <= 0) continue; const dist = Math.hypot(ut.x - 36, ut.y - y0), exp = MUT === 'S' ? 2 * v : v; n++;
  if (!ut.fleeing) continue; if (Math.abs(dist - exp) > 0.6 && !(ut.y <= 1)) bad(`huida con los dados a ${v}: recorre ${dist.toFixed(2)}", libro ${exp}" (2D6 descartando el menor)`);
}
console.log(`disparayhuye: ${n} comprobaciones, ${fallos} discrepancias`); process.exit(fallos ? 1 : 0);
