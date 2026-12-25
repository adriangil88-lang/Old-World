// Oráculo 84 (v1046) — GNOBLAR VIGÍA (Look-Out Gnoblar, new/leg_ogres.txt:948-958): «A champion or character that has joined a unit with this special rule may make a “Look Out, Sir!” roll if there are two or more
// rank and file models in the unit (rather than the usual five). In addition, you may re-roll a “Look Out, Sir!” roll if there are five or more rank and file models in the unit.» Tirada normal (Core): 1 = lo recibe el personaje, 2+ = un modelo de la unidad.
// Montaje: Tirano Ogro (ok_tyrant) unido a Ogros (imp_ogres, 1 Herida por modelo para contar bajas) con la regla; disparo con elección de modelo (1–2 impactos, F10). 2–7 modelos de tropa. Sin la regla: el umbral es 5 y no hay repetición.
// La repetición se aplica al 1 (único resultado que perjudica; el libro dice «re-roll» sin restricción). Lectura del texto: el umbral de dos sustituye al «usual five» (el requisito de mismo tipo de tropa del FAQ no cambia el recuento aquí: el Tirano a pie es del mismo tipo que los Ogros).
import { R, DATA, game, U, put, cur, asks, join } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const sh = DATA.UNITS.crossbowmen, sh0 = { BS: sh.BS, ranged: sh.ranged }, og = DATA.UNITS.imp_ogres, ty = DATA.UNITS.ok_tyrant; const ogW = og.W, ogA = og.arm, tyA = ty.arm, tyW = ty.W, ogS = og.sr; og.W = 1; og.arm = 'none'; ty.arm = 'none'; ty.W = 9;
const run = (tm, vigia, pares, hits) => {
  sh.BS = 3; sh.ranged = { range: 24, s: 10, ap: 0, shots: 1, ab: 0, sr: [], pickModel: true }; og.sr = vigia ? [...ogS.filter((x) => x !== 'lookOut'), 'lookOut'] : ogS.filter((x) => x !== 'lookOut');
  const s = game([{ type: 'crossbowmen', models: 5 }], [{ type: 'ok_tyrant', models: 1 }, { type: 'imp_ogres', models: 10 }], { f: ['empire', 'ok'], phase: 'shoot', active: 0 });
  put(U(s, 'crossbowmen', 0), 36, 40); const w = U(s, 'ok_tyrant', 1), h = U(s, 'imp_ogres', 1); h.models = tm; h.wounds = tm; h.files = Math.min(5, tm); put(h, 36, 33, Math.PI / 2); join(s, w, h);
  const umbral = vigia ? 2 : 5, rep = vigia && tm >= 5, q = [];
  for (let i = 0; i < 5; i++) q.push(i < hits ? 5 : 0); // impactos (BS3 → 4+)
  let exp = 0; for (let i = 0; i < hits; i++) { if (tm < umbral) { exp++; continue; } const [a, b] = pares[i]; q.push(a); if (a === 1 && rep) { q.push(b); if (b === 1) exp++; } else if (a === 1) exp++; }
  globalThis.__DQ = [...q, ...Array(12).fill(5)]; globalThis.__DF = () => 5; cur(s);
  const o = asks(s, (c) => R.apply(c, { t: 'shoot', id: U(c, 'crossbowmen', 0).id, target: U(c, 'imp_ogres', 1).id }), [0], (x) => (x.opts || []).find((z) => /^c:/.test(z[0]))?.[0] || 'none');
  const ww = U(o.s, 'ok_tyrant', 1), hh = U(o.s, 'imp_ogres', 1); return { cw: ww.models <= 0 ? 0 : ww.wounds, troop: hh.models, ok: o.r.ok, exp };
};
for (const vigia of [true, false]) for (const tm of [2, 3, 4, 5, 6, 7]) for (let hits = 1; hits <= 2; hits++) for (const p1 of [[1, 1], [1, 5], [5, 1], [3, 2]]) for (const p2 of hits === 2 ? [[1, 1], [1, 5], [5, 1]] : [[5, 5]]) {
  const r = run(tm, vigia, [p1, p2], hits); n++; if (!r.ok) { bad(`tm ${tm}: el motor no disparó`); continue; }
  let eC = r.exp, eT = hits - r.exp; const wCh = 9; if (MUT === 'A') { eC = Math.min(hits, eC + 1); eT = hits - eC; } if (MUT === 'B' && vigia && tm >= 5) { eC = 0; eT = hits; } if (MUT === 'C' && !vigia && tm >= 2) { eC = 0; eT = hits; }
  const gotC = wCh - r.cw, gotT = 10 > 0 ? tm - r.troop : 0;
  if (gotC !== eC || gotT !== eT) bad(`${vigia ? 'con' : 'sin'} Gnoblar vigía, ${tm} modelos, ${hits} impacto(s), tiradas ${JSON.stringify([p1, p2].slice(0, hits))}: motor personaje −${gotC} y tropa −${gotT}; libro −${eC} y −${eT}`);
}
Object.assign(og, { W: ogW, arm: ogA, sr: ogS }); ty.arm = tyA; ty.W = tyW; sh.BS = sh0.BS; sh.ranged = sh0.ranged;
console.log(`Gnoblar vigía: ${n} mallas (2–7 modelos, con y sin la regla, 1–2 impactos, tiradas 1/5/3 con repetición).`);
console.log('LÍMITE ABIERTO: la repetición se aplica al resultado 1 (el único perjudicial); el campeón de la unidad (en lugar del personaje) y la plantilla se cubren en los tests 117 y 251, no aquí.');
console.log(`Oráculo 84 (Gnoblar vigía): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
