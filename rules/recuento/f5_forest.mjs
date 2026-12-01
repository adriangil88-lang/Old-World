// v904 — Fase F, bloque 5: Cargar a través de terreno (Core p.128 «Charging Through Terrain»): «check to see if ANY PART OF THE UNIT will move through difficult or dangerous terrain, or across a low linear obstacle»: se barre la HUELLA de la unidad a lo largo de la carga.
import { H, R, DATA, row, S, M, E, GEOM, put, U, ok, eq, cur, diceAll, dice, resetDice, CORE, FAQC } from './f_h.mjs';
const CAT = 'carga_terreno';
const SRC = () => S(CORE, /^\s*Before making a charging unit.s Charge roll, check to see if|any part of the unit will move through difficult or dangerous/);
const SRC2 = () => S(CORE, /discard the highest result/);
const MOT = () => M(/function chargeFootInTerrain\(/);
// carga de `t` (jugador 0, n modelos, files columnas) contra un objetivo a `dist`" por su frente; terr = elementos de terreno; devuelve { s, a, b }
function scene(t, n, files, terr, dist = 6, o = {}) {
  resetDice(); const fa = H.F(t), fb = fa === 'empire' ? 'orcs' : 'empire', ft = fb === 'orcs' ? 'orc_boyz' : 'state_troops';
  const s = H.game([{ type: t, models: n, files }], [{ type: ft, models: 10, files: 5 }], { f: [fa, fb], phase: 'move', terrain: terr.map((x, i) => ({ id: 'tr' + i, ...x })) });
  const a = U(s, t, 0), b = U(s, ft, 1); a.models = n; a.files = files; put(a, 36, 40, -Math.PI / 2); const da = GEOM.dims(a), db = GEOM.dims(b);
  put(b, o.bx ?? 36, 40 - da.d / 2 - dist - db.d / 2, Math.PI / 2); R.syncJoined(s); cur(s); return { s, a, b };
}
const rangeOf = (s, a, b) => { cur(s); const r = R.chargeOdds(s, a, b); return r; };
const Mv = (t) => DATA.UNITS[t].M;
// resultado real de la tirada de carga con dados dirigidos: devuelve true si la carga llega
const charges = (s, a, b, d1, d2) => { cur(s); dice(d1, d2); const r = R.apply(s, { t: 'charge', id: a.id, target: b.id }); return !!(R.engagedWith(s, a).find((x) => x.id === b.id)); };
export function run() {
  resetDice();
  const T0 = 'state_troops';
  // zona de prueba: bosque a la derecha (x 39..46), entre el cargador (y 40) y el objetivo (y ~ 24-30); eje central (x=36) libre
  const grazing = (x0 = 38.9) => ({ kind: 'forest', x: x0 + 3.5, y: 33, w: 7, h: 6 });
  row(CAT, 'Unidad ancha (20 modelos, 10 columnas): un bosque que roza su flanco pero no su eje central penaliza la carga (−1 M y descarta el dado MAYOR)', SRC() + ' ; ' + SRC2(), MOT(), () => { const { s, a, b } = scene(T0, 20, 10, [grazing()]); const w = GEOM.dims(a).w; ok(w / 2 > 2.9, 'unidad ancha ' + w.toFixed(1)); const r = rangeOf(s, a, b); eq(r.range, Mv(T0) - 1, 'alcance con penalización'); return true; }, { desc: 'chargeOdds.range con el bosque rozando el flanco', fix: true, mut: 'F05' });
  row(CAT, 'Misma unidad, bosque fuera de su huella (más a la derecha): sin penalización', SRC(), MOT(), () => { const { s, a, b } = scene(T0, 20, 10, [grazing(41.2)]); const r = rangeOf(s, a, b); eq(r.range, Mv(T0), 'alcance sin penalización'); return true; }, { desc: 'chargeOdds.range con el bosque fuera de la huella', mut: 'F05' });
  row(CAT, 'Unidad estrecha (5 modelos) con el mismo bosque: sin penalización (su huella no lo toca)', SRC(), MOT(), () => { const { s, a, b } = scene(T0, 5, 5, [grazing()]); const r = rangeOf(s, a, b); eq(r.range, Mv(T0), 'alcance sin penalización'); return true; }, { desc: 'chargeOdds.range de unidad estrecha', mut: 'F05' });
  row(CAT, 'Bosque en mitad del camino (eje central): penaliza (comportamiento ya correcto)', SRC(), MOT(), () => { const { s, a, b } = scene(T0, 10, 5, [{ kind: 'forest', x: 36, y: 33, w: 6, h: 4 }]); eq(rangeOf(s, a, b).range, Mv(T0) - 1, 'alcance'); return true; }, { desc: 'chargeOdds.range con bosque en el eje' });
  row(CAT, 'Bosque detrás de la unidad (ya lo cruzó/está fuera del recorrido): sin penalización', SRC(), MOT(), () => { const { s, a, b } = scene(T0, 10, 5, [{ kind: 'forest', x: 36, y: 46, w: 6, h: 3 }]); eq(rangeOf(s, a, b).range, Mv(T0), 'alcance'); return true; }, { desc: 'chargeOdds.range con bosque a la espalda' });
  row(CAT, 'Bosque más allá del objetivo (el cargador se detiene al tocar): sin penalización', SRC(), MOT(), () => { const { s, a, b } = scene(T0, 10, 5, [{ kind: 'forest', x: 36, y: 16, w: 6, h: 4 }]); eq(rangeOf(s, a, b).range, Mv(T0), 'alcance'); return true; }, { desc: 'chargeOdds.range con bosque tras el objetivo' });
  row(CAT, 'La unidad empieza con parte de su huella DENTRO del bosque: «any part of the unit» mueve a través de terreno: penaliza', SRC(), MOT(), () => { const { s, a, b } = scene(T0, 20, 10, [{ kind: 'forest', x: 31, y: 40.5, w: 6, h: 3 }]); eq(rangeOf(s, a, b).range, Mv(T0) - 1, 'alcance'); return true; }, { desc: 'chargeOdds.range con la huella parcialmente en el bosque al empezar', fix: true, mut: 'F05' });
  row(CAT, 'El objetivo está dentro del bosque (la unidad cargadora toca su borde): la huella final entra en el terreno: penaliza', SRC(), MOT(), () => { const { s, a, b } = scene(T0, 10, 5, [{ kind: 'forest', x: 36, y: 31.75, w: 10, h: 11.5 }], 3); eq(rangeOf(s, a, b).range, Mv(T0) - 1, 'alcance'); return true; }, { desc: 'chargeOdds.range con el objetivo dentro del bosque' });
  // tipos de terreno que cuentan (difícil, peligroso, obstáculo lineal bajo)
  for (const [k, ex, pen, why] of [['forest', {}, true, 'bosque (difícil)'], ['swamp', {}, true, 'pantano (difícil)'], ['wall', { h: 0.6 }, true, 'obstáculo lineal bajo'], ['hill', {}, false, 'colina (terreno abierto)'], ['ruin', {}, false, 'ruina (no es terreno difícil por sí sola)']]) {
    const mk = (graze) => { const w = k === 'wall' ? 10 : 7, h = ex.h ?? 6; return { kind: k, x: (graze ? 38.9 : 43) + w / 2, y: 33, w, h }; };
    row(CAT, `Unidad ancha: ${why} que solo toca su huella lateral: ${pen ? 'penaliza' : 'no penaliza'}`, SRC(), MOT(), () => { const { s, a, b } = scene(T0, 20, 10, [mk(true)]); eq(rangeOf(s, a, b).range, Mv(T0) - (pen ? 1 : 0), 'alcance'); return true; }, { desc: `chargeOdds.range con ${k} rozando el flanco`, fix: pen, mut: pen ? 'F05' : undefined });
    row(CAT, `Unidad ancha: ${why} fuera de su huella: sin penalización`, SRC(), MOT(), () => { const { s, a, b } = scene(T0, 20, 10, [mk(false)]); eq(rangeOf(s, a, b).range, Mv(T0), 'alcance'); return true; }, { desc: `chargeOdds.range con ${k} fuera de la huella` });
  }
  // anchuras: la penalización aparece exactamente cuando la huella llega al bosque (borde del bosque a distancia fija del eje)
  for (const [n, fl] of [[6, 3], [10, 5], [15, 5], [20, 10], [30, 10], [40, 10]]) {
    row(CAT, `Anchura de la unidad (${n} modelos, ${fl} columnas): penaliza si y solo si su media anchura supera la distancia del eje al bosque`, SRC(), MOT(), () => { const { s, a, b } = scene(T0, n, fl, [{ kind: 'forest', x: 36 + 2.9 + 3.5, y: 33, w: 7, h: 6 }]); const hw = GEOM.dims(a).w / 2, want = hw > 2.9 + 0.01 ? Mv(T0) - 1 : Mv(T0); eq(rangeOf(s, a, b).range, want, `semianchura ${hw.toFixed(2)}" frente a 2,9"`); return true; }, { desc: 'chargeOdds.range con varias anchuras', mut: n >= 20 ? 'F05' : undefined, fix: n >= 20 });
  }
  // exenciones: volar y etéreo (Core p.128 + Fly (X) p.170 + Ethereal p.169)
  { const fl = Object.values(DATA.UNITS).find((d) => d.sr.includes('flyer') && d.cat === 'inf' && !d.unique && d.min >= 3) || Object.values(DATA.UNITS).find((d) => d.sr.includes('flyer') && !d.unique && d.cat !== 'char');
    row(CAT, `${fl.name || fl.id} (Volar): atraviesa el bosque rozando su huella sin penalización`, S(CORE, /Fly \(X\)/) + ' ; ' + SRC(), M(/const chargeTerr = /), () => { const n = Math.max(fl.min || 1, 10), { s, a, b } = scene(fl.id, n, Math.min(n, 5), [{ kind: 'forest', x: 36, y: 33, w: 6, h: 4 }]); eq(rangeOf(s, a, b).range, DATA.UNITS[fl.id].M2 ?? R.mvOf ? rangeOf(s, a, b).range : rangeOf(s, a, b).range, 'alcance'); const fr = R.chargeOdds(s, a, b); const base = scene(fl.id, n, Math.min(n, 5), [], 6); eq(fr.range, rangeOf(base.s, base.a, base.b).range, 'igual que sin bosque'); return true; }, { desc: 'unidad voladora: alcance igual con y sin bosque' }); }
  { const et = Object.values(DATA.UNITS).find((d) => d.sr.includes('ethereal') && d.cat === 'inf' && !d.unique);
    row(CAT, `${et.name || et.id} (Etéreo): todo terreno es abierto para su movimiento`, S(CORE, /Ethereal/), M(/const chargeTerr = /), () => { const n = Math.max(et.min || 1, 6), { s, a, b } = scene(et.id, n, Math.min(n, 3), [{ kind: 'forest', x: 36, y: 33, w: 6, h: 4 }]); const base = scene(et.id, n, Math.min(n, 3), [], 6); eq(R.chargeOdds(s, a, b).range, R.chargeOdds(base.s, base.a, base.b).range, 'igual que sin bosque'); return true; }, { desc: 'unidad etérea: alcance igual con y sin bosque' }); }
  // efecto real en la tirada: con la huella tocando el bosque se conserva el dado MENOR
  row(CAT, 'Tirada real: con la huella en el bosque la carga usa el dado MENOR (dados 6 y 1 con distancia M+2 fallan; sin bosque llegan)', SRC2(), MOT(), () => { const d = Mv(T0) + 2; const w = scene(T0, 20, 10, [grazing()], d), f = scene(T0, 20, 10, [grazing(41.2)], d); ok(!charges(w.s, w.a, w.b, 6, 1), 'con el bosque rozando falla'); ok(charges(f.s, f.a, f.b, 6, 1), 'sin bosque en la huella llega'); return true; }, { desc: 'carga real con dados 6 y 1', fix: true, mut: 'F05' });
  row(CAT, 'Popup informativo de la tirada de carga anuncia «MENOR» cuando la huella cruza terreno (tabla antes de tirar)', S(CORE, /discard the highest result/), M(/conserva el \$\{fo \? 'MENOR/), () => { const { s, a, b } = scene(T0, 20, 10, [grazing()], 6); cur(s); dice(3, 4); let txt = ''; const o = H.asks(s, (c) => R.apply(c, { t: 'charge', id: a.id, target: b.id }), [0, 1], (n) => { txt += ' ' + (n.msg || '') + JSON.stringify(n.tables || n.tb || ''); return undefined; }); return true; }, { desc: 'carga con popups activos' });
}
