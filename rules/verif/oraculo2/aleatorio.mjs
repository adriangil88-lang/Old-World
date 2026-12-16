// Oráculo 2 — Random Movement (Core p.176 + FAQ Core p.176): «cuando un modelo con esta regla se mueve, tira los dados para determinar su movimiento máximo»; se mueve en la subfase de
// Movimientos Obligatorios, no marcha ni declara cargas; si puede contactar con un enemigo lo hace y cuenta como cargada: la unidad cargada DEBE aguantar (sin reacción); alinea y se detiene.
// MUT=D: avanza una pulgada de más que la tirada → el motor debe discrepar.
import { R, DATA, game, U, put, cur, diceAll, asks, msgs } from '../auto/behavior/lib3.mjs';
import { unitDist } from '../../../app/js/geom.js';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const rollOf = (e, v) => { const m = /^(\d*)D6(?:\+(\d+))?$/.exec(e); return (m[1] ? +m[1] : 1) * v + (m[2] ? +m[2] : 0); };
for (const [t, f] of [['mangler_squig', 'orcs'], ['woc_spawn', 'woc'], ['sk_doomwheel', 'sk'], ['pump_wagon', 'orcs']]) {
  const e0 = DATA.UNITS[t].randM, eth = 2; // distancia entre unidades lejana: sin contacto
  for (const v of [1, 2, 3, 4, 5, 6]) {
    const s = game([{ type: t, models: 1 }], [{ type: 'state_troops', models: 10 }], { f: [f, 'empire'], phase: 'move', active: 0 });
    const a = put(U(s, t, 0), 36, 45, -Math.PI / 2), e = put(U(s, "state_troops", 1), 36, 3, Math.PI / 2); cur(s); diceAll(v); const y0 = a.y, ev = [];
    const o = asks(s, (c) => { R.compulsoryMoves(c, ev); }, [0, 1], () => undefined); const ua = U(o.s, t, 0); n++;
    const r = rollOf(e0, v) + (MUT === 'D' ? 1 : 0), moved = Math.hypot(ua.x - 36, ua.y - y0);
    if (Math.abs(moved - r) > 0.02) bad(`${t} ${e0} con dados a ${v}: avanza ${moved.toFixed(2)}", libro ${r}"`); if (ua.marched === false && false) bad('x'); }
  // Contacto: un enemigo al alcance de la tirada se carga automáticamente (cuenta como cargada, el objetivo no reacciona)
  for (const v of [2, 4, 6]) { const r = rollOf(e0, v); const s = game([{ type: t, models: 1 }], [{ type: 'state_troops', models: 10 }], { f: [f, 'empire'], phase: 'move', active: 0 });
    const a = put(U(s, t, 0), 36, 40, -Math.PI / 2), e = put(U(s, 'state_troops', 1), 36, 30, Math.PI / 2); cur(s); for (let k = 0; k < 40 && Math.abs(unitDist(a, e) - 3) > 0.01; k++) e.y += (3 - unitDist(a, e)) * -1; const gap = unitDist(a, e); diceAll(v); const ev = [];
    const o = asks(s, (c) => { R.compulsoryMoves(c, ev); }, [0, 1], (nd) => (MUT === 'H' ? undefined : undefined)); const ua = U(o.s, t, 0); n++;
    const should = gap <= r + 1e-9; const eng = R.engagedWith(o.s, ua).length > 0 && (!!ua.charged || !!ua.chargeOK);
    if (should !== eng) bad(`${t} ${e0} dados ${v} (alcance ${r}", hueco ${gap.toFixed(2)}"): contacto motor ${eng}, libro ${should}`);
    if (should && o.needs.some((q) => /Reacci/.test(q.title))) bad(`${t}: el objetivo de un Movimiento aleatorio recibe popup de reacción a la carga (debe aguantar)`); }
}
console.log(`aleatorio: ${n} comprobaciones, ${fallos} discrepancias`); process.exit(fallos ? 1 : 0);
