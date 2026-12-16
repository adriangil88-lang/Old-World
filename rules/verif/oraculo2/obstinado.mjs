// Oráculo 2 — Stubborn (Core p.178): «La primera vez que esta unidad debe hacer una Prueba de Rotura puede elegir no hacerla y retrocede automáticamente en buen orden, aunque la Fuerza de Unidad
// del bando ganador sea más del doble»; solo la primera vez; una unidad que no es Stubborn no lo adquiere por un personaje Stubborn unido.
// MUT=S|N|J: Stubborn cada vez / ignora la elección «No» / la unidad lo hereda del personaje → debe discrepar el motor.
import { R, DATA, game, U, cur, diceAll, engage, charged, fight, asks, join } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const keep = {}; for (const t of ['state_troops', 'crossbowmen']) { keep[t] = { ...DATA.UNITS[t] }; Object.assign(DATA.UNITS[t], { tt: 'lightInf', sr: ['closeOrder'], A: 1, W: 1, T: 3, S: 3, WS: 3, I: 3, Ld: 7, arm: 'none', Sv: 7, melee: null, ranged: null }); }
DATA.UNITS.state_troops.I = 9;
for (const [stub, used, answer, mod] of [[true, false, 'y', 20], [true, false, 'n', 20], [true, true, 'y', 20], [false, false, 'y', 20], [true, false, 'y', 6]]) {
  DATA.UNITS.crossbowmen.sr = ['closeOrder', ...(stub ? ['stubborn'] : [])];
  const s = game([{ type: 'state_troops', models: 20 }], [{ type: 'crossbowmen', models: mod }], { f: ['empire', 'empire'], phase: 'combat', active: 0 });
  const a = U(s, 'state_troops', 0), b = U(s, 'crossbowmen', 1); a.files = b.files = 5; engage(s, a, b, 'front'); charged(s, a, b, 0); if (used && MUT !== 'S') b.hadBreak = true; cur(s); diceAll(6); n++;
  let asked = false; const o = asks(s, (c) => fight(c), [0, 1], (nd) => { if (nd.title === 'Tozudos') { asked = true; return answer; } return undefined; }); const m = o.r.map((e) => e.msg).join('|');
  const offered = stub && !used; const fled = /Ballesteros: chequeo de ruptura[^|]*huye/.test(m) || /Ballesteros .*huye/.test(m);
  const falls = offered && answer === 'y' && MUT !== 'N';
  if (asked !== offered) bad(`Stubborn=${stub} ya hizo Rotura=${used}: se ofreció=${asked}, libro ${offered}`);
  if (falls === fled) bad(`Stubborn=${stub} ya=${used} respuesta=${answer}: huye=${fled}; libro ${falls ? 'retrocede en buen orden' : 'prueba normal (12 > Ld 7 → huye)'}`);
}
for (const t of Object.keys(keep)) Object.assign(DATA.UNITS[t], keep[t]);
console.log(`obstinado: ${n} comprobaciones, ${fallos} discrepancias`); process.exit(fallos ? 1 : 0);
