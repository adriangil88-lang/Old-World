// Oráculo 2 — Poisoned Attacks (Core p.175 + FAQ Core p.175, que sustituye la primera frase): «si un modelo con Ataques envenenados saca un 6 natural al impactar, puede aplicar +2 a la tirada para herir de ese impacto». F3 vs R3 hiere con 4+ (2+ con el +2). Dados: 5 de impactar y 5 de herir (siempre 2: solo hiere el impacto envenenado).
// MUT=P|N: el 5 también da el +2 / sin la regla → debe discrepar el motor.
import { R, DATA, game, U, cur, dice, diceAll, engage, charged, fight, asks, blows } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const keep = {}; for (const t of ['state_troops', 'crossbowmen']) { keep[t] = { ...DATA.UNITS[t] }; Object.assign(DATA.UNITS[t], { tt: 'lightInf', sr: ['closeOrder'], A: 1, W: 1, T: 3, S: 3, WS: 3, I: 3, arm: 'none', Sv: 7, melee: null, ranged: null }); }
DATA.UNITS.state_troops.I = 9; 
for (const pois of [true, false]) for (const hit of [6, 5]) {
  DATA.UNITS.state_troops.sr = ['closeOrder', ...(pois && MUT !== 'N' ? ['poisoned'] : [])];
  const s = game([{ type: 'state_troops', models: 10 }], [{ type: 'crossbowmen', models: 20 }], { f: ['empire', 'empire'], phase: 'combat', active: 0 });
  const a = U(s, 'state_troops', 0), b = U(s, 'crossbowmen', 1); a.files = b.files = 5; engage(s, a, b, 'front'); charged(s, a, b, 0); cur(s);
  dice(Array(5).fill(hit)); diceAll(2); const o = asks(s, (c) => fight(c), [0, 1]); const bl = blows(o.r).find((x) => /Tropas Estatales/.test(x.who)); n++;
  const want = pois && hit === 6 ? 5 : MUT === 'P' && pois ? 5 : 0; if (!bl || bl.h !== 5 || bl.w !== want) bad(`veneno=${pois} impactar con ${hit}: ${bl?.h} impactos, ${bl?.w} heridas; libro 5 y ${want}`);
}
for (const t of Object.keys(keep)) Object.assign(DATA.UNITS[t], keep[t]);
console.log(`veneno: ${n} comprobaciones, ${fallos} discrepancias`); process.exit(fallos ? 1 : 0);
