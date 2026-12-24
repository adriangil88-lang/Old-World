// Oráculo 56 (v1037) — «¡CUIDADO, SEÑOR!» DE PERSONAJES UNIDOS (Core core.txt:7030-7040 y FAQ Core p.«Look Out, Sir!»: «if there are five or more rank and file models of the SAME TROOP TYPE
// as the character in the unit, the character can make a Look Out, Sir! roll»; FAQ: un personaje de otro tipo de tropa unido a la unidad puede ser apuntado y NO tiene «¡Cuidado, señor!»).
// Un disparo que apunta al personaje: con la tirada (1 = lo recibe el personaje, 2+ = un modelo de la unidad) o sin ella (todos los impactos al personaje, que tiene 2 Heridas y cae con 2).
// Montajes: General a caballo (3 Heridas) unido a 4, 5 y 6 Caballeros (mismo tipo de tropa): con menos de 5 modelos de tropa NO hay ¡Cuidado, señor!. MUT=A..E rompen la expectativa.
import { R, DATA, game, U, put, cur, asks, join } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const sh = DATA.UNITS.crossbowmen, sh0 = { BS: sh.BS, ranged: sh.ranged }, st = DATA.UNITS.empire_knights, arm0 = [st.arm, st.Sv]; st.arm = 'none'; st.Sv = 7; for (const k of ['empire_general_h']) DATA.UNITS[k].arm0 = [DATA.UNITS[k].arm, DATA.UNITS[k].Sv];
const SET = { kn4: ['empire_general_h', 4, true], kn5: ['empire_general_h', 5, true], kn6: ['empire_general_h', 6, true], kn4c: ['empire_general_h', 4, true, { champ: true, std: true, mus: true }], kn5c: ['empire_general_h', 5, true, { champ: true, std: true, mus: true }] };
const W0 = { kn4: 3, kn5: 3, kn6: 3, kn4c: 3, kn5c: 3 }; // Heridas del personaje (el Mago en pegaso suma las de la montura en su perfil de unidad)
const run = (key, hits, lo) => {
  const [ch, tm, same, ext] = SET[key]; sh.BS = 3; sh.ranged = { range: 24, s: 10, ap: 0, shots: 1, ab: 0, sr: [], pickModel: true };
  DATA.UNITS[ch].arm = 'none'; DATA.UNITS[ch].Sv = 7;
  const s = game([{ type: 'crossbowmen', models: 5 }], [{ type: ch, models: 1 }, { type: 'empire_knights', models: tm, ...(ext || {}) }], { f: ['empire', 'empire'], phase: 'shoot', active: 0 });
  put(U(s, 'crossbowmen', 0), 36, 40); const w = U(s, ch, 1), h = U(s, 'empire_knights', 1); h.files = Math.min(5, tm); put(h, 36, 33, Math.PI / 2); join(s, w, h);
  const rf = h.models; globalThis.__DQ = [...Array.from({ length: 5 }, (_, i) => (i < hits ? 5 : 0)), ...(same && rf >= 5 ? lo : []), ...Array(12).fill(5)]; globalThis.__DF = () => 5; cur(s);
  const o = asks(s, (c) => R.apply(c, { t: 'shoot', id: U(c, 'crossbowmen', 0).id, target: U(c, 'empire_knights', 1).id }), [0], (q) => (q.opts || []).find((x) => /^c:/.test(x[0]))?.[0] || 'none');
  const ww = U(o.s, ch, 1), hh = U(o.s, 'empire_knights', 1); return { cw: ww.models <= 0 ? 0 : ww.wounds, troop: hh.models, rf, ok: o.r.ok };
};
for (const key of Object.keys(SET)) for (let h = 1; h <= 3; h++) for (let mask = 0; mask < 1 << h; mask++) {
  const lo = Array.from({ length: h }, (_, i) => (mask >> i & 1 ? 1 : 5)); const r = run(key, h, lo); n++;
  if (!r.ok) { bad(`${key}: el motor no disparó`); continue; }
  const [, , same] = SET[key]; const loOn = same && r.rf >= 5 && MUT !== 'D';
  let hc = loOn ? lo.filter((x) => x === 1).length : h, hu = h - hc; if (MUT === 'A') { hc = h; hu = 0; } if (MUT === 'B') { hu = h; hc = 0; }
  const expW = Math.max(0, W0[key] - hc - (MUT === 'C' ? 1 : 0)), expT = Math.min(...[SET[key][1]]) - hu - (MUT === 'E' ? 1 : 0);
  if (r.cw !== expW || r.troop !== expT) bad(`${key} ${h} impacto(s), ¡Cuidado, señor! ${loOn ? lo.join('/') : 'sin tirada'}: motor personaje ${r.cw} heridas y ${r.troop} de tropa; libro ${expW} y ${expT}`);
}
sh.BS = sh0.BS; sh.ranged = sh0.ranged; [st.arm, st.Sv] = arm0; for (const k of ['empire_general_h']) { [DATA.UNITS[k].arm, DATA.UNITS[k].Sv] = DATA.UNITS[k].arm0; delete DATA.UNITS[k].arm0; }
console.log(`Personajes unidos y «¡Cuidado, señor!»: ${n} mallas (General a caballo con 4, 5 y 6 Caballeros, y con 4 y 5 incluido el grupo de mando; 1-3 impactos; resultados 1/5).`);
console.log('(Core «Command group»: los modelos del grupo de mando cuentan como tropa para toda regla que hable de «rank and file»: con 5 Caballeros incluidos campeón, portaestandarte y músico SÍ hay ¡Cuidado, señor!, con 4 no.) LÍMITE ABIERTO: las unidades con modelos de otro tipo (mix: Cuidadores, Ratas Gigantes…) no se ejercitan; solo Caballeros del Imperio con General a caballo.');
console.log(`Oráculo 56 (Cuidado señor con menos de cinco): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
