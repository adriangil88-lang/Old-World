// Oráculo 2 — Impact Hits (X) (Core p.172): «solo los realiza un modelo que carga y se ha movido 3" o más y está en contacto de peana»; golpean automáticamente con la Fuerza sin modificar.
// Montaje: unidad sintética con Impactos fijos (3) F3 contra T3 sin armadura (herir con 6 forzado): 3 bajas si la carga movió ≥3", 0 si no. MUT=G|N: umbral 2" / sin impactos → debe discrepar.
import { R, DATA, game, U, put, cur, dice, diceAll, asks, fight } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const half = (t) => 25 / 25.4;
Object.assign(DATA.UNITS.crossbowmen, { tt: 'lightInf', sr: ['closeOrder'], W: 1, T: 3, arm: 'none', Sv: 7, ranged: null });
const st = DATA.UNITS.state_troops; const keep = { impact: st.impact, S: st.S, sr: st.sr }; Object.assign(st, { impact: { n: '3', S: 3, ap: 0 }, S: 3, sr: ['closeOrder'] });
for (const y of [32.5, 33.32, 33.77, 33.85, 34, 35.5, 37, 38]) {
  const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'crossbowmen', models: 10 }], { f: ['empire', 'empire'], phase: 'move', active: 0 });
  const a = put(U(s, 'state_troops', 0), 36, y, -Math.PI / 2), b = put(U(s, 'crossbowmen', 1), 36, 28.85, Math.PI / 2); cur(s); const gap = (y - 0.984) - (28.85 + 0.984);
  dice([6, 6]); diceAll(6); n++;
  const o = asks(s, (c) => R.apply(c, { t: 'charge', id: U(c, 'state_troops', 0).id, target: U(c, 'crossbowmen', 1).id }), [0, 1], (nd) => (nd.title === 'Reacción a la carga' ? 'hold' : undefined));
  if (process.env.DBG) console.log(o.needs.map(x=>x.title), o.r.events.map(e=>e.msg).join(" | ").slice(0,300)); cur(o.s); diceAll(6); const o2 = asks(o.s, (c) => fight(c), [0, 1]); const msg = o2.r.map((e) => e.msg).join('|'); const m = /Impactos de carga de [^:]+: (\d+) impactos → (\d+) bajas/.exec(msg);
  const want = MUT === 'N' ? false : gap >= (MUT === 'G' ? 2 : 3) - 1e-9;
  if (!!m !== want) bad(`hueco ${gap.toFixed(2)}": impactos ${m ? m[1] : 'no'}; libro ${want ? '3' : 'ninguno'}`);
  else if (m && (+m[1] !== 3 || +m[2] !== 3)) bad(`hueco ${gap.toFixed(2)}": ${m[1]} impactos, ${m[2]} bajas; libro 3 y 3`);
}
Object.assign(st, keep);
console.log(`impacto: ${n} comprobaciones, ${fallos} discrepancias`); process.exit(fallos ? 1 : 0);
