// Oráculo 2 — Orden de golpe en combate cuerpo a cuerpo (Core p.146 «Who Strikes First?», «Charging Units», «Fallen Warriors», «Simultaneous Combat», «How Many Attacks?»).
// Montaje sintético (modelos de 1 Herida, F3 T3 HA3, 5 de frente, todo se hiere con 6s forzados, sin salvaciones): el que golpea primero mata toda la fila de contacto del otro
// y los muertos antes de su turno pierden sus ataques. Esperado según el TEXTO: Iniciativa efectiva = I + 1 por pulgada completa movida al cargar (máx. +3 al frente, +4 a flanco/retaguardia, tope 10);
// mayor I golpea primero; empate = simultáneo (los dos golpean). MUT=I|F|T|S: sin bonificación de carga / +4 al frente / sin tope 10 → debe discrepar el motor.
import { R, DATA, game, U, put, cur, diceAll, engage, charged, fight, asks, msgs, blows } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const keep = {}; for (const t of ['state_troops', 'crossbowmen']) { const d = DATA.UNITS[t]; keep[t] = { tt: d.tt, sr: d.sr, I: d.I, A: d.A, W: d.W, T: d.T, S: d.S, WS: d.WS, arm: d.arm, Sv: d.Sv, melee: d.melee, ranged: d.ranged }; Object.assign(d, { tt: 'lightInf', sr: ['closeOrder'], A: 1, W: 1, T: 3, S: 3, WS: 3, arm: 'none', Sv: 7, melee: null, ranged: null }); }
const eff = (I, dist, side) => { const cap = side === 'front' ? 3 : 4; let b = Math.min(side === 'front' && MUT === 'F' ? 4 : cap, Math.floor(dist + 1e-9)); if (MUT === 'I') b = 0; const v = I + b; return MUT === 'T' ? v : Math.min(10, v); };
for (const side of ['front', 'flank']) for (const Ia of [1, 3, 5, 8, 9]) for (const Ib of [1, 3, 5, 6, 8, 10]) for (const dist of [0, 1, 2.5, 3.9, 6]) {
  DATA.UNITS.state_troops.I = Ia; DATA.UNITS.crossbowmen.I = Ib;
  const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'crossbowmen', models: 10 }], { f: ['empire', 'empire'], phase: 'combat', active: 0 });
  const a = U(s, 'state_troops', 0), b = U(s, 'crossbowmen', 1); a.files = b.files = 5; engage(s, a, b, side); charged(s, a, b, dist); cur(s); diceAll(6);
  const o = asks(s, (c) => fight(c), [0, 1]); const bl = blows(o.r); n++;
  const ea = eff(Ia, dist, side), eb = Ib; const aHits = bl.some((x) => /Tropas Estatales/.test(x.who) && x.n > 0), bHits = bl.some((x) => /Ballesteros/.test(x.who) && x.n > 0);
  const wantA = side === 'flank' ? true : !(eb > ea), wantB = !(ea > eb); // a flanco, el defensor solo tiene 2 modelos en la fila (la de su costado): no puede aniquilar la fila de 5 del atacante // quien es golpeado antes pierde sus ataques (la fila de contacto muere entera)
  if (aHits !== wantA || bHits !== wantB) bad(`${side} I ${Ia}+carga ${dist}" (=${ea}) vs I ${Ib}: motor A golpea=${aHits} B golpea=${bHits}; libro A=${wantA} B=${wantB}`);
}
// Strike First / Strike Last (Core p.177-178): I 10 / I 1 «antes de otros modificadores»; si se tienen ambas se anulan; luego se suma la bonificación de carga (tope 10)
const SRS = { none: [], sf: ['strikeFirst'], sl: ['strikeLast'], both: ['strikeFirst', 'strikeLast'] };
const baseI = (I, k) => (k === 'both' || k === 'none' ? I : k === 'sf' ? (MUT === 'S' ? I : 10) : 1);
for (const ka of Object.keys(SRS)) for (const kb of Object.keys(SRS)) for (const [Ia, Ib] of [[3, 3], [4, 7], [9, 2]]) for (const dist of [0, 3]) {
  DATA.UNITS.state_troops.I = Ia; DATA.UNITS.crossbowmen.I = Ib; DATA.UNITS.state_troops.sr = ['closeOrder', ...SRS[ka]]; DATA.UNITS.crossbowmen.sr = ['closeOrder', ...SRS[kb]];
  const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'crossbowmen', models: 10 }], { f: ['empire', 'empire'], phase: 'combat', active: 0 });
  const a = U(s, 'state_troops', 0), b = U(s, 'crossbowmen', 1); a.files = b.files = 5; engage(s, a, b, 'front'); charged(s, a, b, dist); cur(s); diceAll(6);
  const o = asks(s, (c) => fight(c), [0, 1]); const bl = blows(o.r); n++;
  const ea = Math.min(10, baseI(Ia, ka) + Math.min(3, dist)), eb = Math.min(10, baseI(Ib, kb));
  const aH = bl.some((x) => /Tropas Estatales/.test(x.who) && x.n > 0), bH = bl.some((x) => /Ballesteros/.test(x.who) && x.n > 0);
  if (aH !== !(eb > ea) || bH !== !(ea > eb)) bad(`SF/SL A=${ka} (I${Ia}→${ea}) B=${kb} (I${Ib}→${eb}) carga ${dist}": motor A=${aH} B=${bH}; libro A=${!(eb > ea)} B=${!(ea > eb)}`);
}
DATA.UNITS.state_troops.sr = ['closeOrder']; DATA.UNITS.crossbowmen.sr = ['closeOrder'];
for (const t of Object.keys(keep)) Object.assign(DATA.UNITS[t], keep[t]);
console.log(`melee: ${n} comprobaciones, ${fallos} discrepancias`);
process.exit(fallos ? 1 : 0);
