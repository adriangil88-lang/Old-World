// Oráculo 2 — Ataques extra por reglas especiales (Core p.169-171): Furious Charge «turno en que hizo un movimiento de carga de 3" o más: +1 Ataque»; Frenzy: +1 Ataque.
// Y «Hatred (X)»: repite los fallos al impactar contra el enemigo odiado SOLO en la primera ronda de combate (Core p.171).
// MUT=F|Z|H: Furious Charge desde 2" / Frenzy sin bonificación / Hatred en cualquier ronda → debe discrepar el motor.
import { R, DATA, game, U, put, cur, dice, diceAll, engage, charged, fight, asks, blows } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const keep = {}; for (const t of ['state_troops', 'crossbowmen']) { const d = DATA.UNITS[t]; keep[t] = { ...d }; Object.assign(d, { tt: 'lightInf', sr: ['closeOrder'], A: 1, W: 1, T: 3, S: 3, WS: 3, I: 3, arm: 'none', Sv: 7, melee: null, ranged: null }); }
const run = (srA, dist, chargeOn = true, dflt = 3) => { DATA.UNITS.state_troops.sr = ['closeOrder', ...srA];
  const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'crossbowmen', models: 20 }], { f: ['empire', 'empire'], phase: 'combat', active: 0 }); const a = U(s, 'state_troops', 0), b = U(s, 'crossbowmen', 1); a.files = b.files = 5; engage(s, a, b, 'front'); if (chargeOn) charged(s, a, b, dist); cur(s); diceAll(dflt);
  const o = asks(s, (c) => fight(c), [0, 1]); const bl = blows(o.r).filter((x) => /Tropas Estatales/.test(x.who)); return { bl, s: o.s, o }; };
for (const [rule, dists, per] of [['furiousCharge', [0, 2, 2.9, 3, 4, 6], (d) => (d >= (MUT === 'F' ? 2 : 3) ? 2 : 1)], ['frenzy', [0], () => (MUT === 'Z' ? 1 : 2)]]) for (const d of dists) {
  const { bl } = run([rule], d); n++; const want = 5 * per(d); if (!bl.length || bl[0].n !== want) bad(`${rule} carga ${d}": ${bl[0]?.n} ataques; libro ${want}`);
}
// sin carga ni regla: 5 ataques (control)
{ const { bl } = run([], 0, false); n++; if (bl[0]?.n !== 5) bad(`control: ${bl[0]?.n} ataques ≠ 5`); }
// Hatred (X): repite los fallos al impactar en la PRIMERA ronda. Dados alternos 1,6,1,6…: con Hatred cada fallo se repite y acierta (5); sin Hatred solo aciertan los 6 (2)
for (const [hat, later] of [[true, false], [false, false], [true, true]]) {
  DATA.UNITS.state_troops.sr = ['closeOrder', ...(hat ? ['hatred'] : [])]; const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'crossbowmen', models: 20 }], { f: ['empire', 'empire'], phase: 'combat', active: 0 });
  const a = U(s, 'state_troops', 0), b = U(s, 'crossbowmen', 1); a.files = b.files = 5; a.hate = b.id; if (later) a.fought = true; engage(s, a, b, 'front'); cur(s); dice([1, 6, 1, 6, 1, 6, 1, 6, 1, 6]); diceAll(1);
  const o = asks(s, (c) => fight(c), [0, 1], (nd) => (/odio|Odio|Hatred/.test(nd.title) ? nd.opts[0][0] : undefined)); const bl = blows(o.r).filter((x) => /Tropas Estatales/.test(x.who)); n++;
  const want = hat && (!later || MUT === "H") ? 5 : 2; if (bl[0] && bl[0].h !== want) bad(`Hatred=${hat} (ronda posterior=${later}): ${bl[0].h} impactos tras repetir los fallos; libro ${want}`);
  if (process.env.DBG) console.log(hat, bl[0], o.needs.map((x) => x.title));
}
for (const t of Object.keys(keep)) Object.assign(DATA.UNITS[t], keep[t]);
console.log(`ataques: ${n} comprobaciones, ${fallos} discrepancias`); process.exit(fallos ? 1 : 0);
