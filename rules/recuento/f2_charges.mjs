// v904 — Fase F, bloque 2: cargas conjuntas, escaramuza, modelo único, cargas forzadas (Impetuosidad) — Core p.121-130.
import { H, R, DATA, row, S, M, GEOM, put, U, ok, eq, cur, resetDice, diceAll, CORE } from './f_h.mjs';
import { game, engage } from '../verif/auto/behavior/lib3.mjs';
const CAT = 'cargas_especiales';
const CJ = () => S(CORE, /Units A and B have both declared a charge against unit/) + ' ; ' + S(CORE, /Multiple Charge Targets/);
const CSK = () => S(CORE, /Skirmishers|skirmish/);
const IMP = () => S(CORE, /Impetuous$|Impetuous\s{2,}/);
const eng = (s, a, c) => R.engagedWith(s, a).some((x) => x.id === c.id);
function joint(aT, bT, cT, xa, xb, n = 10) {
  resetDice(); const f = DATA.UNITS[aT].faction, fb = DATA.UNITS[cT].faction;
  const s = game([{ type: aT, models: n }, { type: bT, models: n }], [{ type: cT, models: 20 }], { f: [f, fb], phase: 'move' });
  const us = s.units.filter((u) => u.owner === 0 && u.models > 0), a = us[0], b = us[1], c = U(s, cT, 1);
  put(c, 36, 20, Math.PI / 2); const dc = GEOM.dims(c); a.models = b.models = n; a.files = b.files = 5; const da = GEOM.dims(a);
  put(a, xa, 20 + dc.d / 2 + 4 + da.d / 2, -Math.PI / 2); put(b, xb, 20 + dc.d / 2 + 4 + da.d / 2 + (Math.abs(xa - xb) < da.w ? da.d + 1 : 0), -Math.PI / 2); R.syncJoined(s); cur(s); s.active = 0; diceAll(6);
  return { s, a, b, c, da, dc };
}
export function run() {
  const CASES = [['state_troops', 'state_troops', 'orc_boyz'], ['state_troops', 'greatswords', 'orc_boyz']];
  let k = 0;
  for (const [aT, bT, cT] of CASES) for (const [xa, xb, lab] of [[33.5, 38.5, 'separadas, a ambos lados del centro'], [34, 38.5, 'contiguas con deseos que se pisan'], [36, 37.5, 'una detrás de la otra con el mismo punto de contacto']]) {

    row(CAT, `Carga conjunta (${aT} + ${bT} → ${cT}), unidades ${lab}: ambas traban al objetivo sin superponerse (Core p.130: «maximum number of models from each unit make base contact»)`, CJ(), M(/function jointCharges\(/), () => { const { s, a, b, c } = joint(aT, bT, cT, xa, xb); const r = R.apply(s, { t: 'chargeAll', id: a.id, list: [{ id: a.id, target: c.id }, { id: b.id, target: c.id }] }); ok(r.ok !== false, 'charge OK ' + (r.err || '')); ok(eng(s, a, c) && eng(s, b, c), 'ambas trabadas'); const pa = GEOM.corners(a), pb = GEOM.corners(b); ok(!GEOM.polysOverlap(pa, pb, 0.02), 'sin solape entre las dos cargadoras'); return true; }, { desc: 'chargeAll con dos unidades al mismo arco', mut: 'F11' });
    row(CAT, `Carga conjunta (${aT} + ${bT} → ${cT}), ${lab}: el reparto cabe en el frente enemigo cuando cabe (ambas con el máximo contacto posible)`, CJ(), M(/jointOff = x0 \+ it\.w \/ 2/), () => { const { s, a, b, c, dc } = joint(aT, bT, cT, xa, xb); R.apply(s, { t: 'chargeAll', id: a.id, list: [{ id: a.id, target: c.id }, { id: b.id, target: c.id }] }); const sep = Math.abs((a.x - b.x) * 1); const dd = (u) => GEOM.dims(u).w; ok(sep >= (dd(a) + dd(b)) / 2 - 0.2, `separación ${sep.toFixed(2)} vs mínima ${(dd(a) + dd(b)) / 2}`); return true; }, { desc: 'separación entre centros tras la carga', mut: 'F11' });
  }
  // una sola carga: sin reparto
  row(CAT, 'Una sola unidad carga: no hay reparto conjunto (jointOff queda nulo): se mueve por su camino más corto', CJ(), M(/if \(arr\.length < 2\) continue;/), () => { const { s, a, c } = joint('state_troops', 'state_troops', 'orc_boyz', 33.5, 60); R.apply(s, { t: 'chargeAll', id: a.id, list: [{ id: a.id, target: c.id }] }); ok(eng(s, a, c), 'trabada'); eq(a.jointOff ?? null, null, 'jointOff'); return true; }, { desc: 'chargeAll con una sola unidad' });
  // escaramuza
  const SKT = Object.values(DATA.UNITS).filter((d) => d.sr.includes('skirmish') && d.cat === 'inf' && !d.unique && d.faction === 'empire').map((d) => d.id).slice(0, 2).concat(['state_troops']);
  for (const t of SKT.slice(0, 2)) {
    row(CAT, `${t} (Escaramuza): carga como bloque, traba al objetivo y se detiene a 1/2" (Core p.184: separación entre modelos; la carga mueve a la unidad entera)`, CSK(), M(/!has\(u, 'skirmish'\) && !u\.hostId && u\.jointOff == null/), () => { resetDice(); const s = game([{ type: t, models: 8 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'move' }); const a = s.units.find((u) => u.owner === 0 && u.models > 0), c = U(s, 'orc_boyz', 1); put(c, 36, 20, Math.PI / 2); const dc = GEOM.dims(c), da = GEOM.dims(a); put(a, 36, 20 + dc.d / 2 + 3 + da.d / 2, -Math.PI / 2); R.syncJoined(s); cur(s); s.active = 0; diceAll(6); R.apply(s, { t: 'chargeAll', id: a.id, list: [{ id: a.id, target: c.id }] }); ok(eng(s, a, c), 'trabada'); return true; }, { desc: 'chargeAll de escaramuzadores', v: 'PARCIAL', nota: 'el motor mueve el bloque, no cada modelo por separado (colocación libre modelo a modelo no implementada)' });
  }
  // modelo único
  row(CAT, 'Modelo único (personaje suelto) carga: traba al objetivo por el camino más corto', S(CORE, /Charge Move/), M(/function placeCharge\(/), () => { resetDice(); const s = game([{ type: 'empire_captain', models: 1 }], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: 'move' }); const a = U(s, 'empire_captain', 0), c = U(s, 'orc_boyz', 1); put(c, 36, 20, Math.PI / 2); const dc = GEOM.dims(c), da = GEOM.dims(a); put(a, 38, 20 + dc.d / 2 + 3 + da.d / 2, -Math.PI / 2); R.syncJoined(s); cur(s); s.active = 0; diceAll(6); R.apply(s, { t: 'chargeAll', id: a.id, list: [{ id: a.id, target: c.id }] }); ok(eng(s, a, c), 'trabado'); return true; }, { desc: 'chargeAll de un modelo único' });
  // forzada (Impetuosidad)
  const IM = Object.values(DATA.UNITS).filter((d) => d.sr.includes('impetuous') && d.cat === 'inf' && !d.unique && d.faction === 'orcs').map((d) => d.id).slice(0, 3);
  for (const t of IM) row(CAT, `${t} (Impetuoso): con chequeo de Liderazgo fallido (doble 6) debe declarar carga; con doble 1 lo supera siempre (Core p.168 Impetuous)`, IMP(), M(/function impetuousTests\(/), () => { for (const [dv, want] of [[6, true], [1, false]]) { resetDice(); const s = game([{ type: t, models: 10 }], [{ type: 'state_troops', models: 10 }], { f: ['orcs', 'empire'], phase: 'move' }); const a = s.units.find((u) => u.owner === 0 && u.models > 0), c = U(s, 'state_troops', 1); put(c, 36, 20, Math.PI / 2); const dc = GEOM.dims(c), da = GEOM.dims(a); put(a, 36, 20 + dc.d / 2 + 5 + da.d / 2, -Math.PI / 2); R.syncJoined(s); cur(s); s.active = 0; diceAll(dv); R.impetuousTests(s, []); eq(!!a.impFail, want, 'impFail con dados ' + dv); } return true; }, { desc: 'impetuousTests con doble 6 y doble 1'});
}
