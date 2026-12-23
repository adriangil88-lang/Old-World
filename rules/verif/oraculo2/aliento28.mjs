// Oráculo 28 (v1029) — ARMAS DE ALIENTO (Breath Weapon): cada fila «N/A S AP reglas» del libro/FAQ contra el perfil de aliento del motor
// (ranged / rangedAlt / opciones `opts[].patch.ranged`): Fuerza, Perforación (N/A = sin salvación de armadura), Ataques flamígeros, Ataques mágicos,
// Heridas múltiples y reglas de la nota (siempre hiere con X+, Pánico, Nocivo...). Y la comprobación inversa: todo perfil de aliento del motor debe tener fila en el libro.
import fs from 'node:fs';
import { DATA } from '../auto/behavior/engine.mjs';
const RT = new URL('../../', import.meta.url).pathname; const MUT = process.env.MUT || '';
let fallos = 0, comps = 0; const bad = (m) => { fallos++; console.log('FALLO ' + m); };
const cache = {}; const rd = (f) => (cache[f] ||= fs.readFileSync(RT + f, 'utf8').split('\n'));
const flat = (r) => (r ? [r, ...(r.multi || [])] : []);
const perfiles = (id) => { const u = DATA.UNITS[id]; if (!u) return null; const o = []; for (const k of ['ranged', 'rangedAlt', 'ranged2']) for (const r of flat(u[k])) if (r.breath || r.fireCol) o.push([k, r]); for (const op of u.opts || []) for (const k of ['ranged', 'rangedAlt', 'ranged2']) for (const r of [...flat(op.patch?.[k]), ...flat(op.patch?.set?.[k])]) if (r.breath) o.push(['opt:' + op.id + ':' + k, r]); return o; };
// [archivo, regex de la fila, ids del motor, extras esperados {alw?:n, pan?:1, nox?:1}]
const F = [
  ['aj_chaos.txt', /Dark Fire of Chaos\s+N\/A/, ['woc_lord_dragon', 'woc_galrauch', 'woc_exalted_dragon', 'woc_champion_ruin_dragon'], {}],
  ['aj_chaos.txt', /Fumes of Contagion\s+N\/A/, ['woc_lord_dragon', 'woc_galrauch', 'woc_exalted_dragon', 'woc_champion_ruin_dragon'], { fumes: 1 }],
  ['aj_orcs.txt', /Swamp breath\s+N\/A/, ['troll_hag'], { pan: 1 }],
  ['aj_tk.txt', /Swarming Mass\s+N\/A/, ['tk_apophas'], { alw: 4 }],
  ['fof.txt', /Steam gun\s+N\/A\s+3\s/, ['dw_gyro', 'dw_gyrobomber'], {}],
  ['fof.txt', /Soporific breath\s+N\/A/, ['we_lord_dragon'], {}],
  ['fof.txt', /Dragon fire\s+N\/A\s+4\s+-1/, ['he_prince_moon', 'he_prince_star', 'he_archmage_star', 'he_prince_sun', 'he_noble_sun', 'he_archmage_moon', 'he_dragonmage'], {}],
  ['rh.txt', /Flaming breath\s+N\/A\s+4\s+-\s/, ['woc_chimera'], {}],
  ['rh.txt', /Breath of\s+N\/A\s+3\s+-2/, ['tk_king_dragon', 'tk_hpriest_dragon'], {}],
  ['new/aj_highelves.txt', /Briny breath\s+N\/A/, ['he_merwyrm'], {}],
  ['new/leg_chaosdwarfs.txt', /Sorcerous\s+N\/A/, ['cd_prophet_lammasu', 'cd_daemonsmith_lammasu'], {}],
  ['new/leg_darkelves.txt', /Noxious breath\s+N\/A/, ['de_dreadlord_dragon', 'de_supreme_dragon'], { nox: 1 }],
  ['new/leg_darkelves.txt', /Fiery breath\s+N\/A\s+\*/, ['de_hydra'], { sW: 1 }],
  ['new/leg_lizardmen.txt', /Fiery breath\s+N\/A\s+4\s+-1/, ['lm_salamander'], {}],
  ['new/leg_lizardmen.txt', /Venom spray\s+N\/A/, ['lm_troglodon'], { alw: 5 }],
  ['new/leg_ogres.txt', /Flaming breath\s+N\/A\s+4\s+-1/, ['ok_firebelly'], {}],
  ['new/leg_ogres.txt', /Chill breath\s+N\/A\s+2\s+-1/, ['ok_tyrant_thunder', 'ok_bruiser_thunder', 'ok_hunter_thunder', 'ok_thundertusk'], {}],
  ['rh.txt', /Acidic vomit\s+N\/A/, ['bm_cockatrice'], {}],
  ['rh.txt', /Fiery roar\s+N\/A/, ['tk_warsphinx'], {}],
  ['new/leg_ogres.txt', /Scatter shot\s+N\/A/, ['ok_ironblaster'], {}],
  ['new/leg_daemons.txt', /Scatter shot\s+N\/A/, ['dm_skullcannon'], {}],
  ['new/leg_skaven.txt', /Billowing Death\s+N\/A/, ['sk_plaguepriest_furnace'], { alw: 6 }],
  ['new/cathay_aj.txt', /Dragon fire N\/A/, ['ct_miaoying'], {}],
  ['new/leg_vampires.txt', /Pestilential breath\s+N\/A/, ['vc_count_dragon', 'vc_necro_dragon'], {}],
];
const num = (x) => (x === 'N/A' ? 'NA' : x === '-' ? 0 : Math.abs(+x));
const vistos = new Set();
for (const [f, re, ids, ex] of F) {
  const L = rd(f); const i = L.findIndex((x) => re.test(x)); if (i < 0) { bad(`${f}: ya no hay fila ${re}`); continue; }
  const m = L[i].match(/N\/A\s+(\*|\d+)\s*(N\/A|-\d|-)[\s_]*(.*)/); if (!m) { bad(`${f}:${i + 1}: fila ilegible`); continue; }
  const S = m[1], AP = num(m[2]); const col = L[i].indexOf(m[3]); const w = (m[3] + ' ' + (L[i + 1] || '').slice(Math.max(0, col - 2), col + 70)).replace(/\s+/g, ' ');
  const flam = /Flaming/.test(w), mag = /Magical/.test(w), mw = (w.match(/Multiple Wounds \((\w+)\)/) || [])[1] || null;
  for (const id of ids) { const P = perfiles(id); const nm = `${id} [${f}:${i + 1}]`;
    if (!P || !P.length) { bad(`${nm}: el motor no tiene arma de aliento`); continue; }
    const okP = ex.fumes ? P.some(([, r]) => r.fumes) : P.some(([k, r]) => { const apE = r.noArmour ? 'NA' : (r.ap ?? 1); return (S === '*' ? r.sW : String(r.s) === String(S)) && apE === (MUT === 'A' && id === 'woc_chimera' ? 1 : AP) && !!r.flaming === flam && (!!r.magical === mag || (r.fumes && mag)) && String(r.dmg ?? '') === String(mw ?? '') ; });
    comps++; if (!okP) bad(`${nm}: libro S${S} PA ${AP}${flam ? ' flam' : ''}${mag ? ' mág' : ''}${mw ? ' MW' + mw : ''} · motor ${P.map(([k, r]) => `${k}:S${r.s} PA ${r.noArmour ? 'NA' : r.ap}${r.flaming ? ' flam' : ''}${r.magical ? ' mág' : ''}${r.dmg ? ' MW' + r.dmg : ''}`).join(' | ')}`);
    for (const [k] of P) vistos.add(id + '|' + k);
    if (ex.fumes) { comps++; const src = fs.readFileSync(RT + '../app/js/rules.js', 'utf8'); if (!/gMode === 'fumes'\) \{[^}]*woundAndSave\(s, target, hT, 2, 0,[^}]*noArmour: true/.test(src)) bad(`${nm}: el modo Humos no hiere con F2 sin salvación de armadura`); }
    if (ex.alw) { comps++; if (!P.some(([, r]) => r.alwaysW === ex.alw)) bad(`${nm}: siempre hiere con ${ex.alw}+ ausente`); }
    if (ex.pan) { comps++; if (!P.some(([, r]) => r.panicHit)) bad(`${nm}: Pánico por herida ausente`); }
    if (ex.nox) { comps++; if (!P.some(([, r]) => r.noxious)) bad(`${nm}: Nocivo ausente`); } } }
// inversa: todo perfil de aliento del motor debe estar cubierto por una fila de arriba o declarado fuera
const sinFila = []; const FUERA = new Set(['cd_manburner|ranged']); // K'daai Quemahombres: unidad heredada con list '_none' (no está en ninguna lista de ejército); el libro (leg_chaosdwarfs.txt:295-310) no le da arma de aliento const sinFila = [];
for (const id of Object.keys(DATA.UNITS)) for (const [k, r] of perfiles(id) || []) { if (!r.breath) continue; comps++; if (!vistos.has(id + '|' + k) && !FUERA.has(id + '|' + k)) sinFila.push(id + '.' + k); }
for (const x of sinFila) bad('perfil de aliento del motor sin fila en el oráculo: ' + x);
// Objetos con arma de aliento: perfil base de BREATHW (rules.js) + sobrescrituras del objeto, y coste/un solo uso
const rs = fs.readFileSync(RT + '../app/js/rules.js', 'utf8'); const bw = rs.match(/const BREATHW = \{([^}]*)\}/)[1]; const BW = { s: +bw.match(/s: (\d)/)[1], ap: +bw.match(/ap: (\d)/)[1], flaming: /flaming: true/.test(bw), magical: /magical: true/.test(bw) };
const OBJ = [['ct_fires', 'new/cathay_dawn.txt', /The Fires N\/A/, true, 20], ['cdl_breath', 'new/leg_chaosdwarfs.txt', /N\/A 4 -2\s+Breath Weapon/, true, 25], ['brsaj_wyrm', 'new/aj_bretonnia.txt', /N\/A\s+4\s+-1\s+Breath Weapon/, true, 20], ['dml_contagion', 'new/leg_daemons.txt', /N\/A\s+3\s+-2\s+Breath Weapon/, false, 25]];
for (const [id, f, re, unico, coste] of OBJ) { const it = DATA.ITEMS[id]; const L = rd(f); const i = L.findIndex((x) => re.test(x)); if (!it || i < 0) { bad(`objeto ${id}: sin objeto o sin fila (${f})`); continue; }
  const m = L[i].match(/N\/A\s+(\d)\s+-(\d)/) || L[i].match(/N\/A (\d) -(\d)/); const win = L.slice(i, i + 4).join(' '); const S = +m[1], AP = +m[2], fl = /Flaming/.test(win), mg = /Magical/.test(win);
  const eS = it.breathS || BW.s, eAP = it.breathAp || BW.ap, eFl = it.breathS ? false : BW.flaming, eMg = BW.magical; const nm = `${id} [${f}:${i + 1}]`;
  comps += 5; if (eS !== S) bad(`${nm}: S libro ${S} · motor ${eS}`); if (eAP !== AP + (MUT === 'B' && id === 'cdl_breath' ? 1 : 0)) bad(`${nm}: PA libro ${AP} · motor ${eAP}`); if (eFl !== fl) bad(`${nm}: flamígero libro ${fl} · motor ${eFl}`); if (eMg !== mg) bad(`${nm}: mágico libro ${mg} · motor ${eMg}`);
  if (!!it.single !== unico) bad(`${nm}: un solo uso libro ${unico} · motor ${!!it.single}`); comps++; if (it.cost !== coste) bad(`${nm}: coste libro ${coste} · motor ${it.cost}`); }
console.log(`Oráculo 28 (armas de aliento): ${F.length} filas + ${OBJ.length} objetos · ${comps} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
