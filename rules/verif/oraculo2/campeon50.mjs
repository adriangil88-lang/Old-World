// Oráculo 50 (v1036) — «¡CUIDADO, SEÑOR!» DE PERSONAJES UNIDOS (Core core.txt:7030-7040 y FAQ Core p.«Look Out, Sir!»: «if there are five or more rank and file models of the SAME TROOP TYPE
// as the character in the unit, the character can make a Look Out, Sir! roll»; FAQ: un personaje de otro tipo de tropa unido a la unidad puede ser apuntado y NO tiene «¡Cuidado, señor!»).
// Un disparo que apunta al personaje: con la tirada (1 = lo recibe el personaje, 2+ = un modelo de la unidad) o sin ella (todos los impactos al personaje, que tiene 2 Heridas y cae con 2).
// Montajes: Mago a pie en infantería regular (mismo tipo, 15 modelos) y Mago en pegaso en infantería regular (otro tipo). MUT=A..E rompen la expectativa.
import { R, DATA, game, U, put, cur, asks, join } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const sh = DATA.UNITS.crossbowmen, sh0 = { BS: sh.BS, ranged: sh.ranged }, st = DATA.UNITS.state_troops, arm0 = st.arm; st.arm = 'none'; for (const k of ['empire_mage', 'empire_mage_peg']) DATA.UNITS[k].arm0 = DATA.UNITS[k].arm;
const SET = { pie15: ['empire_mage', 15, true], peg15: ['empire_mage_peg', 15, false] };
const W0 = { pie15: 2, peg15: 3 }; // Heridas del personaje (el Mago en pegaso suma las de la montura en su perfil de unidad)
const run = (key, hits, lo) => {
  const [ch, tm, same] = SET[key]; sh.BS = 3; sh.ranged = { range: 24, s: 10, ap: 0, shots: 1, ab: 0, sr: [], pickModel: true };
  DATA.UNITS[ch].arm = 'none';
  const s = game([{ type: 'crossbowmen', models: 5 }], [{ type: ch, models: 1 }, { type: 'state_troops', models: tm }], { f: ['empire', 'empire'], phase: 'shoot', active: 0 });
  put(U(s, 'crossbowmen', 0), 36, 40); const w = U(s, ch, 1), h = U(s, 'state_troops', 1); h.files = 5; put(h, 36, 33, Math.PI / 2); join(s, w, h);
  const rf = h.models; globalThis.__DQ = [...Array.from({ length: 5 }, (_, i) => (i < hits ? 5 : 0)), ...(same && rf >= 5 ? lo : []), ...Array(12).fill(5)]; globalThis.__DF = () => 5; cur(s);
  const o = asks(s, (c) => R.apply(c, { t: 'shoot', id: U(c, 'crossbowmen', 0).id, target: U(c, 'state_troops', 1).id }), [0], (q) => (q.opts || []).find((x) => /^c:/.test(x[0]))?.[0] || 'none');
  const ww = U(o.s, ch, 1), hh = U(o.s, 'state_troops', 1); return { cw: ww.models <= 0 ? 0 : ww.wounds, troop: hh.models, rf, ok: o.r.ok };
};
for (const key of Object.keys(SET)) for (let h = 1; h <= 2; h++) for (let mask = 0; mask < 1 << h; mask++) {
  const lo = Array.from({ length: h }, (_, i) => (mask >> i & 1 ? 1 : 5)); const r = run(key, h, lo); n++;
  if (!r.ok) { bad(`${key}: el motor no disparó`); continue; }
  const [, , same] = SET[key]; const loOn = same && r.rf >= 5 && MUT !== 'D';
  let hc = loOn ? lo.filter((x) => x === 1).length : h, hu = h - hc; if (MUT === 'A') { hc = h; hu = 0; } if (MUT === 'B') { hu = h; hc = 0; }
  const expW = Math.max(0, W0[key] - hc - (MUT === 'C' ? 1 : 0)), expT = 15 - hu - (MUT === 'E' ? 1 : 0);
  if (r.cw !== expW || r.troop !== expT) bad(`${key} ${h} impacto(s), ¡Cuidado, señor! ${loOn ? lo.join('/') : 'sin tirada'}: motor personaje ${r.cw} heridas y ${r.troop} de tropa; libro ${expW} y ${expT}`);
}
sh.BS = sh0.BS; sh.ranged = sh0.ranged; st.arm = arm0; for (const k of ['empire_mage', 'empire_mage_peg']) { DATA.UNITS[k].arm = DATA.UNITS[k].arm0; delete DATA.UNITS[k].arm0; }
console.log(`Personajes unidos y «¡Cuidado, señor!»: ${n} mallas (Mago a pie con 15 modelos de tropa y Mago en pegaso; 1-2 impactos; resultados 1/5).`);
console.log('LÍMITE ABIERTO: no se verifica aquí el Mago a pie con menos de 5 modelos de tropa (el montaje de la malla no conserva la reducción de modelos al clonar el estado), el reparto de impactos NO dirigidos con menos de cinco modelos del mismo tipo (FAQ: primero un impacto a cada modelo de la unidad), ni Gnoblar vigía (2+ modelos con repetición), ni el campeón bajo plantilla o en combate.');
console.log(`Oráculo 50 (Personajes unidos, ¡Cuidado, señor!): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
