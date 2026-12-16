// Oráculo 2 — Movimiento (Core p.122-125 «Basic Movement», «Marching», «Enemy Sighted», maniobras «Turn», «Move Backwards/Sideways»).
// Independiente del motor: los valores esperados salen del TEXTO (avance ≤ M; marcha ≤ 2M, columna 3M, solo avanzar/virar; atrás y de lado a mitad de M;
// girar 90° gasta ¼ de M y se sigue avanzando; «Enemy Sighted»: enemigo (no huido) a ≤ 8" al empezar a marchar → prueba de Ld).
// MUT=F|M|B|T|E|H|K|V: cambia la expectativa del oráculo (avance / marcha ×2 / atrás-lado / giro / avistado / huido) → debe discrepar el motor.
import { R, DATA, game, U, put, cur } from '../auto/behavior/lib3.mjs';
import { unitDist } from '../../../app/js/geom.js';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const eps = 0.15;
const mk = (type, enemyAt, fleeing) => {
  const s = game([{ type, models: 20 }], [{ type: 'orc_boyz', models: 20 }], { f: ['empire', 'orcs'], phase: 'move', active: 0 });
  const a = put(U(s, type, 0), 36, 40, -Math.PI / 2); const e = put(U(s, 'orc_boyz', 1), 36, enemyAt, Math.PI / 2); if (fleeing) e.fleeing = true; cur(s); return { s, a };
};
const pm = (s, a, x, y, f, march) => R.previewMove(s, a.id, { x: a.x + x, y: a.y + y, face: f ?? a.face }, march);
for (const type of ['state_troops', 'orc_boyz', 'crossbowmen']) {
  const M = DATA.UNITS[type].M;
  // avance recto: permitido hasta M exacto
  for (const k of [-0.5, -0.1, 0.1, 0.5]) { const { s, a } = mk(type, 2); const lim = M * (MUT === 'F' ? 1.25 : 1); const r = pm(s, a, 0, -(M + k)); n++; if (r.ok !== (k < 0 && M + k <= lim + 1e-6) && !(MUT === 'F')) bad(`${type} avance ${M + k}" ok=${r.ok}`); if (MUT === 'F' && r.ok === (M + k <= lim)) bad(`${type} avance ${M + k}" coincide con el límite mutado`); }
  // marcha: el doble (Core p.123); solo hay Ld si hay enemigo a ≤ 8"
  for (const k of [-0.5, 0.3]) { const { s, a } = mk(type, 2); const ok = pm(s, a, 0, -(2 * M + k), a.face, true); n++; const exp = k < 0; if (MUT === 'M' ? ok.ok === exp : ok.ok !== exp) bad(`${type} marcha ${2 * M + k}" ok=${ok.ok}`); }
  // atrás y de lado: mitad de M
  for (const [nm, dx, dy] of [['atrás', 0, 1], ['lado', 1, 0]]) for (const k of [-0.3, 0.3]) {
    const { s, a } = mk(type, 2); const d = M / 2 + k; const r = pm(s, a, dx * d, dy * d); n++; const exp = k < 0 || MUT === 'B';
    if (r.ok !== exp) bad(`${type} ${nm} ${d}" ok=${r.ok}`);
    if (!r.ok) continue; if (MUT !== 'B' && Math.abs(r.cost - 2 * d) > eps) bad(`${type} ${nm}: coste ${r.cost} ≠ ${2 * d}`);
  }
  // marchar no permite ir atrás ni de lado
  { const { s, a } = mk(type, 2); const r = pm(s, a, 0, 1, a.face, true); n++; if (r.ok) bad(`${type}: marchando se permitió ir atrás`); }
  // girar 90°: ¼ de M y se puede seguir avanzando con lo que queda (3/4 M)
  { const { s, a } = mk(type, 2); const f2 = a.face + Math.PI / 2; const rest = M * 3 / 4; const ok = R.previewMove(s, a.id, { x: a.x + Math.cos(f2) * (rest - 0.2), y: a.y + Math.sin(f2) * (rest - 0.2), face: f2 }, false); n++;
    const bg = R.previewMove(s, a.id, { x: a.x + Math.cos(f2) * (rest + 0.4), y: a.y + Math.sin(f2) * (rest + 0.4), face: f2 }, false); n++;
    const expOk = true, expBig = MUT === 'T';
    if (ok.ok !== expOk) bad(`${type}: girar 90° y avanzar ${rest - 0.2}" no permitido (${ok.reason})`);
    if (bg.ok !== expBig) bad(`${type}: girar 90° y avanzar ${rest + 0.4}" permitido ok=${bg.ok} (debería exceder ¾ M)`);
  }
}
// Marching Column (Core p.101/123): unidad de orden cerrado más profunda que ancha triplica M al marchar y no puede declarar carga; en orden de combate solo ×2
for (const [files, col] of [[2, true], [3, true], [5, false], [10, false]]) {
  const { s, a } = mk('state_troops', 2); a.files = files; cur(s); const M = DATA.UNITS.state_troops.M; const deeper = Math.ceil(10 / files) > files; n++;
  if (deeper !== col) bad(`oráculo: ${files} filas de frente`);
  const lim = (col && MUT !== 'K' ? 3 : 2) * M; const okIn = pm(s, a, 0, -(lim - 0.4), a.face, true).ok, okOut = pm(s, a, 0, -(lim + 0.4), a.face, true).ok;
  if (!okIn || okOut) bad(`${files} modelos de frente (${col ? 'columna' : 'combate'}): marcha ${lim - 0.4}" ok=${okIn} / ${lim + 0.4}" ok=${okOut}`);
  const ct = R.chargeTargets(s, a); void ct;
}
// Reserve Move (Core p.177): al final de la fase de Disparo, salvo que cargara, marchara o huyera en el Movimiento; mueve como en Movimiento básico (≤ M, maniobra normal), no marcha
{ const M = DATA.UNITS.state_troops.M; const orig = DATA.UNITS.state_troops.sr; DATA.UNITS.state_troops.sr = [...orig, 'reserveMove'];
  for (const [flag, can] of [['', true], ['marched', false], ['charged', false], ['fleeing', false]]) for (const ph of ['move', 'shoot']) {
    const { s, a } = mk('state_troops', 2); s.phase = ph; if (flag) a[flag] = true; cur(s); n++;
    const r = R.previewMove(s, a.id, { x: a.x, y: a.y - (M - 0.3), face: a.face }, false, true); const want = ph === 'shoot' && can && MUT !== 'V';
    if (r.ok !== want) bad(`Reserve move fase ${ph} ${flag || 'sin banderas'}: ok=${r.ok}, libro ${want}`);
    if (ph === 'shoot' && can) { const r2 = R.previewMove(s, a.id, { x: a.x, y: a.y - (M + 0.4), face: a.face }, false, true); n++; if (r2.ok) bad('Reserve move: avanzó más de M'); }
  }
  DATA.UNITS.state_troops.sr = orig; }
// Enemy Sighted: enemigo no huido a ≤ 8" (hueco entre peanas) → prueba de Ld al marchar; a > 8" o huido → sin prueba
for (const gapW of [3, 7.5, 9, 12]) for (const fl of [false, true]) {
  const { s, a } = mk('state_troops', 40 - gapW - 6, fl); const e = s.units.find((u) => u.owner === 1); const gap = unitDist(a, e); n++;
  const r = pm(s, a, 0, -1, a.face, true);
  const sighted = gap <= 8 && !fl; const want = MUT === 'E' ? !sighted : MUT === 'H' ? gap <= 8 : sighted;
  if (r.test !== want) bad(`Enemy Sighted hueco ${gap.toFixed(2)}" huido=${fl}: test=${r.test} esperado ${want}`);
}
console.log(`movimiento: ${n} comprobaciones, ${fallos} discrepancias`);
process.exit(fallos ? 1 : 0);
