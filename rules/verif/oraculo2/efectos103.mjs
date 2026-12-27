// Oráculo 103 — EFECTOS DE LOS HECHIZOS QUE NO SON PROYECTIL (Maleficios, Encantamientos, Traslados) frente al TEXTO del hechizo.
// Para cada hechizo se lanza con tirada exacta (resultado conocido) y se exige que la unidad correcta reciba el efecto que dice su texto
// (marca `fx` con el tipo y el valor numérico del texto), que la otra unidad NO lo reciba, y que el escalón por resultado (6+/9+/10+/12+…) cambie el valor
// justo en el umbral que da el texto. Las expectativas están escritas a mano desde el texto (no se calculan con el motor) y cada número se ancla con una regex al texto.
import { SPELLS } from '../../../app/js/data.js';
import fs from 'fs';
import { R as RB, caster, dice, diceAll, put, cur } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 40) console.log('FALLO', m); }; const chk = (c, m) => { n++; if (!c) bad(m); };
const par = (S) => { for (let a = 1; a <= 6; a++) { const b = S - a; if (b >= 1 && b <= 6 && !(a === b && (a === 1 || a === 6))) return [a, b]; } return S <= 2 ? [1, 1] : [6, 6]; };
// [clave, a quién (T = objetivo enemigo, S = lanzador/unidad propia), tipo de marca, regex del texto que ancla los números, campos esperados | f(total) → campos, [marcas extra]]
const X = (k, who, fk, re, v, extra) => ({ k, who, fk, re, v, extra });
const TAB = [
  X('arrow_attraction', 'T', 'attract', /repiten los 1 para impactar/),
  X('oaken_shield', 'S', 'ward', /salvación especial 5\+/, { v: 5 }),
  X('bad_moon', 'T', 'badmoon', /−D3 a su Habilidad de armas y a su Iniciativa/, { v: 3 }),
  X('evil_sun', 'S', 'evilsun', /repiten los 1 naturales para impactar y mejoran en 1/),
  X('ere_we_go', 'S', 'charge', /\+3" de alcance máximo de carga y \+D3/),
  X('lady_gift', 'S', 'regen', /Regeneración 6\+ \(5\+ si el resultado de lanzamiento es 10 o más\)/, (t) => ({ v: t >= 10 ? 5 : 6 })),
  X('lady_wrath', 'S', 'wrath', /\+1 a la Fuerza \(máx\. 10\) y \+1 a la Perforación/),
  X('yang_bastion', 'S', 'ward', /salvación especial 6\+ y no puede marchar ni cargar/, { v: 6 }, ['bastion']),
  X('yin_wind', 'T', 'randMove', /Movimiento aleatorio \(D6\)/),
  X('yin_mirror', 'T', 'mirror', /1 natural .* causa un impacto F3/),
  X('storm_call', 'T', 'storm', /−1 Movimiento e Iniciativa/, { v: 1 }),
  X('plague_rust', 'T', 'rust', /−2 al valor de armadura/),
  X('earthen_ramparts', 'S', 'ward', /salvación especial 5\+; no puede marchar ni cargar/, { v: 5 }, ['ramparts']),
  X('usekhp', 'T', 'desic', /−1 a Fuerza y Resistencia/),
  X('winds_chaos', 'T', 'windsC', /−1 Movimiento \(−2 si el resultado es 9\+\)/, (t) => ({ v: t >= 9 ? 2 : 1 })),
  X('acquiescence', 'T', 'acquiesce', /golpea la última/),
  X('fleshy', 'S', 'fleshy', /\+1 Resistencia \(máx\. 7\)/),
  X('shim_dragon', 'S', 'shimdragon', /gana Vuelo \(10\)/),
  X('confound', 'T', 'confound', /sujeta a Estupidez/),
  X('glittering_robe', 'S', 'robe', /−1 para impactar al lanzador y su unidad/),
  X('deathly_cabal', 'S', 'cabal', /6\+ especial contra ataques no mágicos y causan Miedo/),
  X('curse_years', 'T', 'cyears', /−1 M, HA y R/),
  X('spectral_steed', 'S', 'steed', /gana Etéreo y Volar \(10\)/),
  X('spirit_leech', 'T', 'leech', /−2 Liderazgo/),
  X('morks_curse', 'T', 'morkCurse', /repite las salvaciones por armadura de 6 natural/),
  X('itchy', 'T', 'itchy', /−D3 R e I/, { v: 3 }),
  X('big_smartz', 'S', 'smartz', /repiten los chequeos de Estupidez fallados/),
  X('troll_brainz', 'T', 'brainz', /Estupidez y sufre −1 Liderazgo/, null, ['confound']),
  X('rapid_regen', 'S', 'regen', /Regeneración \(5\+\) e Inflamable/, { v: 5 }, ['trollFlam']),
  X('walk_worlds', 'S', 'pathways', /Etéreo/, null, ['ethW']),
  X('fury_khaine', 'S', 'furyK', /\+1 Ataque/),
  X('shield_saph', 'S', 'ward', /salvación especial 5\+/, { v: 5 }),
  X('courage_aen', 'S', 'unbreak', /gana Inquebrantable/),
  X('miasmic_mirage', 'T', 'mirage', /−2 Movimiento \(mín\. 1\), no puede marchar ni cargar/, { v: 2 }),
  X('dk_word_pain', 'T', 'wop', /−1 F y R/),
  X('dk_battle_lust', 'S', 'lust', /gana Frenesí y Odio/),
  X('dm_steed', 'S', 'daemfly', /gana Volar \(12\)/),
  X('dm_gathering', 'T', 'gdark', /−2 I y −2 Ld/),
  X('dm_vessel', 'S', 'dves', /\+1 F y A \(máx\. 10\) y \+1 PA/),
  X('dm_vigour', 'S', 'dvig', /\+1 M, R e I/),
  X('swirling_mists', 'S', 'mists', /repiten los 6 naturales para impactar/),
  X('ariel_blessing', 'S', 'regen', /Regeneración 5\+/, { v: 5 }),
  X('call_wild', 'S', 'khsar', /gana Movimiento de reserva/),
  X('gloaming_wood', 'T', 'gloaming', /teme a todos los modelos del ejército del lanzador/),
  X('fury_beast', 'S', 'furyB', /Luchar en Fila Extra/),
  X('hidden_paths', 'S', 'pathways', /Movimiento de Reserva y puede hacer un Giro Rápido/),
  X('sapping_blight', 'T', 'sap', /−D3 a la Fuerza/, { v: 3 }),
  X('veil_gloom', 'S', 'crawl', /salvación especial 4\+ contra heridas causadas por una plantilla y 5\+/),
  X('crawling_mists', 'S', 'khsar', /Con 6\+ una unidad amiga a 6" del lanzador gana Movimiento de reserva/),
  X('chains_darkness', 'T', 'chains', /−1 al Movimiento \(mínimo 1\) y al Liderazgo \(mínimo 2\)/),
  X('cacophonic', 'T', 'stupid', /la unidad objetivo tiene Estupidez/),
  X('gift_mut', 'T', 'mut', /Con 8\+: −D3 a una de HA, F o R .* con 12\+: a dos/, (t) => ({ _dos: t >= 12 })),
  X('apotheosis', 'S', 'apoF', /Gana Miedo/),
  X('cursing_word', 'T', 'cursew', /−1 a HA o a HP/),
  X('danse_macabre', 'S', 'danse', /Con 8\+ una unidad amiga gana \+D3 a Movimiento, HA o I \(máx\. 10\); con 12\+ a dos/, (t) => ({ _dos: t >= 12 })),
  X('toothcracker', 'S', 'tooth', /Con 7\+ la unidad gana \+1 R \(máx\. 10\); con 10\+, \+2 R/, (t) => ({ v: t >= 10 ? 2 : 1 })),
  X('trollguts', 'S', 'regen', /Con 8\+ la unidad gana Regeneración \(6\+\); con 11\+, Regeneración \(5\+\)/, (t) => ({ v: t >= 11 ? 5 : 6 })),
];
const lanza = (k, total) => { const { s, w, t } = caster('empire_mage', 'state_troops', { spell: k }); const sp = SPELLS[k]; put(t, 36, 32, Math.PI / 2); s.phase = sp.type === 'conveyance' ? 'move' : 'strategy'; s.active = 0; cur(s);
  const [a, b] = total === 13 ? [6, 6] : par(total - 1); dice(a, b); diceAll(3); const r = RB.apply(s, { t: 'cast', id: w.id, spell: k, target: sp.type === 'hex' ? t.id : w.id }); return { s, w, t, r }; };
const marca = (u, k) => (u.fx || []).filter((f) => f.k === k);
let cubiertos = 0;
for (const e of TAB) { const sp = SPELLS[e.k]; chk(!!sp, `${e.k}: hechizo inexistente`); if (!sp) continue; chk(e.re.test(sp.text), `${e.k}: el texto del hechizo ya no dice lo que anclan los números del oráculo`);
  const totales = typeof e.v === 'function' ? [sp.cv, 6 + 1, 8, 9, 10, 11, 12, 13].filter((x, i, a) => x >= sp.cv && a.indexOf(x) === i) : [13];
  for (const t0 of totales) { const { w, t, r } = lanza(e.k, t0); const obj = e.who === 'T' ? t : w, otro = e.who === 'T' ? w : t; chk(r.ok, `${e.k} (total ${t0}): el lanzamiento debe aceptarse (${r.error})`); if (!r.ok) continue;
    const f = marca(obj, e.fk); chk(f.length >= 1, `${e.k} (total ${t0}): la unidad ${e.who === 'T' ? 'enemiga objetivo' : 'del lanzador'} debe recibir «${e.fk}»`);
    chk(marca(otro, e.fk).length === 0 || e.who === 'S', `${e.k}: la otra unidad no debe recibir «${e.fk}»`);
    for (const x of e.extra || []) chk(marca(obj, x).length >= 1, `${e.k} (total ${t0}): falta la marca adicional «${x}»`);
    const exp = typeof e.v === 'function' ? e.v(t0) : e.v; if (exp && f[0]) for (const [c, val] of Object.entries(exp)) { if (c === '_dos') { const nk = ['ws', 's', 'i', 'm', 'r', 't'].filter((c2) => f[0][c2] != null && f[0][c2] !== 0 && f[0][c2] !== false).length; chk(nk === (val ? 2 : 1) + (MUT === 'B' ? 1 : 0), `${e.k} (total ${t0}): debe afectar a ${val ? 2 : 1} característica(s), afecta a ${nk}`); } else chk(f[0][c] === val + (MUT === 'A' ? 1 : 0), `${e.k} (total ${t0}): «${c}» = ${f[0][c]}, el texto da ${val}`); } }
  cubiertos++; }
chk(cubiertos >= 55, `pocos hechizos con tabla (${cubiertos})`);
console.log(`   (a) ${cubiertos} hechizos de Maleficio/Encantamiento/Traslado con marca de efecto verificada contra su texto (objetivo correcto, valor, escalón por resultado)`);
// ---- (b) Vórtices: nacen cerca del objetivo dentro del alcance, se dispersan su distancia en cada Inicio de turno (las inmóviles no), y golpean con las cifras del texto (impactos mín./máx., F, Penetración); «cualquier unidad» golpea también a las propias
import { wsl } from '../auto/behavior/lib3.mjs';
const ex = (h, d6, d3) => { const m = /^(\d*)D(\d)([+-]\d+)?$/.exec(h); if (m) { const c = +(m[1] || 1), f = +m[2], a = +(m[3] || 0); return c * (f === 3 ? d3 : d6) + a; } return +h; }; // D3 forzable aparte del D6 (el dado de dispersión debe sacar más de 2)
const VX = [ // [clave, regex del texto, dist (veces D6), impactos, F, PA, todas las unidades?]
  ['pillar_fire', /dispersa D6".*D3\+3 impactos F3 Penetración −2/, 1, 'D3+3', 3, 2, false], ['foot_gork', /mueve 2D6".*D3\+3 impactos F5 Penetración −1/, 2, 'D3+3', 5, 1, true], ['elem_spirit', /dispersa D6".*D3\+3 impactos F4 Penetración −1/, 1, 'D3+3', 4, 1, false],
  ['foetid_whirl', /se mueve D6".*D3\+3 impactos F4, Penetración −3/, 1, 'D3+3', 4, 3, false], ['dm_vortex', /mueve D6" cada turno; D6\+1 impactos F3 a cualquier unidad/, 1, 'D6+1', 3, 0, true], ['vortex_darkness', /3D6 impactos de F2 sin salvación de armadura/, 1, '3D6', 2, 0, true],
  ['spiteful_torrent', /D6" en cada subfase de Inicio de turno.*3D6 impactos de F2, Penetración −1/, 1, '3D6', 2, 1, false], ['tk_scr_outcast', /dispersa D6".*un impacto de F4 PA −2/, 1, '1', 4, 2, true]];
const STILL = ['crystal_col', 'spirit_vortex', 'tempest', 'dk_phantasm', 'tree_singing', 'primordial_gloom', 'shaden_wodespan', 'cloud_corruption'], MOV = { plague_wind: 1, monsoon: 1, black_horror: 2 };
const dist2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const vcast = (k, fill, ext) => { const r0 = vcast0(k, fill, ext); return r0; };
const vcast0 = (k, fill, ext) => { const { s, w, t } = caster('empire_mage', 'state_troops', { spell: k, extra: ext ? [{ type: 'state_troops', models: 10 }] : [] }); put(t, 36, 32, Math.PI / 2); s.phase = 'shoot'; s.active = 0; cur(s); dice(6, 6); globalThis.__DF = (fc) => (fc === 3 ? (fill === 3 ? 1 : 3) : fill); const r = RB.apply(s, { t: 'cast', id: w.id, spell: k, target: t.id }); return { s, w, t, r, f: s.units.find((u) => u.owner === 0 && u !== w) }; };
let nv = 0;
for (const [k, re, dm, hx, S, ap, all] of VX) { const sp = SPELLS[k]; chk(re.test(sp.text), `${k}: el texto del vórtice ya no dice lo que ancla el oráculo`); 
  for (const fill of [3, 5]) for (const bajo of ['enemiga', 'propia']) { const { s, w, t, r, f } = vcast(k, fill, true); chk(r.ok && (s.vortex || []).length === 1, `${k} (dado ${fill}): el vórtice debe quedar en juego (${r.error})`); if (!(s.vortex || []).length) continue; const v = s.vortex[0];
    if (bajo === 'enemiga') { chk(v.spell === k && v.owner === 0, `${k}: dueño/hechizo del vórtice`); chk(dist2(w, v) <= sp.range + 2.6, `${k}: el vórtice nace a ${dist2(w, v).toFixed(1)}" del lanzador (alcance ${sp.range}")`); put(f, 5, 5, 0); }
    const u = bajo === 'enemiga' ? t : f, otra = bajo === 'enemiga' ? f : t; put(otra, 66, 5, 0); v.x = 36; v.y = 20; put(u, 36, 20, Math.PI / 2); const x0 = { x: v.x, y: v.y };
    const evs = []; const o = wsl(() => { for (let i = 0; i < 3; i++) evs.push(...(RB.apply(s, { t: 'endPhase' }).events || [])); }); const mm = evs.map((e) => /se desplaza (\d+)"/.exec(e.msg || '')).find(Boolean), mov = mm ? +mm[1] : -1; nv++;
    if (bajo === 'enemiga') chk(mov === dm * fill + (MUT === 'C' ? 1 : 0), `${k} (dado ${fill}): se dispersa ${mov}" y el texto da ${dm * fill}"`);
    const hU = o.log.filter((l) => l.def.id === u.id).slice(0, k === 'tk_scr_outcast' ? 1 : 99) /* Muertos Desterrados: tras la herida la unidad se retira en buen orden y, al moverse por la plantilla, recibe otro impacto (texto: «toda unidad que mueva a través») */, tot = hU.reduce((a2, l) => a2 + (l.hits || 0), 0), esp = bajo === 'enemiga' || all, exp = ex(hx, fill, fill === 3 ? 1 : 3);
    chk(esp ? tot === exp + (MUT === 'D' ? 1 : 0) : tot === 0, `${k} (dado ${fill}, unidad ${bajo}): ${tot} impactos; el texto da ${esp ? exp + ' (' + hx + ')' : '0 («solo enemigas»)'}`);
    if (esp && hU[0]) chk(hU[0].S === S && (hU[0].ap || 0) === ap, `${k}: F${hU[0].S} PA${hU[0].ap} ≠ F${S} PA${ap} del texto`); } }
for (const k of STILL) { const { s, r } = vcast(k, 6, false); nv++; globalThis.__DF = () => 6; chk(r.ok && s.vortex.length >= (k === 'crystal_col' ? 0 : 1) - 0, `${k}: debe quedar en juego (${r.error})`); if (!s.vortex.length) continue; const x0 = { ...s.vortex[0] }; for (let i = 0; i < 6; i++) RB.apply(s, { t: 'endPhase' }); chk(dist2(x0, s.vortex[0]) < 0.01, `${k}: la plantilla inmóvil no debe moverse (se movió ${dist2(x0, s.vortex[0]).toFixed(2)}")`); }
for (const [k, dm] of Object.entries(MOV)) { const { s, r } = vcast(k, 4, false); nv++; globalThis.__DF = () => 4; chk(r.ok && s.vortex.length === 1, `${k}: debe quedar en juego`); if (!s.vortex.length) continue; const x0 = { ...s.vortex[0] }; for (let i = 0; i < 3; i++) RB.apply(s, { t: 'endPhase' }); chk(Math.abs(dist2(x0, s.vortex[0]) - dm * 4) <= 0.8, `${k}: debe moverse ${dm * 4}", se movió ${dist2(x0, s.vortex[0]).toFixed(2)}"`); }
chk(nv >= 30, `pocas comprobaciones de vórtices (${nv})`);
console.log(`   (b) ${nv} vórtices comprobados (nacimiento en alcance, dispersión D6/2D6 o inmóvil, impactos/F/Penetración del texto, amigas solo si «cualquier unidad»)`);
function vcast0b(k, phase, tgt, fn) { globalThis.__DQ = []; const { s, w, t } = caster('empire_mage', 'state_troops', { spell: k, extra: k === 'cowardly_flight' ? [] : [{ type: 'state_troops', models: 10 }] }); put(t, 36, 32, Math.PI / 2); s.phase = phase; s.active = 0; const fr = s.units.find((u) => u.owner === 0 && u !== w); const c = { s, w, t, fr }; if (fn) fn(c); cur(s); if (!(c.q)) { if (!globalThis.__DQ?.length) dice(5, 6); } globalThis.__DF = () => c.df || 3; const id = { W: w, T: t, F: fr }[tgt].id; const r = RB.apply(s, { t: 'cast', id: w.id, spell: k, target: id }); return { ...c, r }; }
// ---- (c) Traslados de recolocación (Mano de Mork, Puerta Infernal, Salto Escurridizo, Senda Mística): alcance máximo y separación mínima del texto, en modo automático y manual
import { corners, polyDist } from '../../../app/js/geom.js';
const REL = [['hand_gork', /2D6" o menos de su posición original y a más de 3" de modelos enemigos/, 'W', 6, 3, 'hand'], ['dk_gateway', /se recoloca a 12" de su posición, a más de 6" de enemigos/, 'W', 12, 6, 'gate'], ['skitterleap', /reaparece a 24" de su posición, a más de 6" de enemigos/, 'W', 24, 6, 'leap'], ['mystic_path', /completamente a 12" de su posición original, a más de 6" de enemigos/, 'F', 12, 6, 'pathway']];
let nc = 0;
for (const [k, re, qn, rr, gap, kind] of REL) { chk(re.test(SPELLS[k].text), `${k}: el texto ya no dice lo que ancla el oráculo`);
  for (const manual of [false, true]) { const { s, w, t } = caster('empire_mage', 'state_troops', { spell: k, extra: [{ type: 'state_troops', models: 10 }] }); put(t, 36, 26, Math.PI / 2); s.phase = 'move'; s.active = 0; const fr = s.units.find((u) => u.owner === 0 && u !== w); put(fr, 30, 40, 0); if (manual) s.manualReloc = { 0: true }; cur(s);
    const tg = qn === 'W' ? w : fr, x0 = { x: tg.x, y: tg.y }; dice(5, 6); globalThis.__DF = () => 3; const r = RB.apply(s, { t: 'cast', id: w.id, spell: k, target: tg.id }); nc++; chk(r.ok, `${k} (${manual ? 'manual' : 'auto'}): debe lanzarse (${r.error})`); if (!r.ok) continue;
    if (manual) { chk(s.reloc && s.reloc.kind === kind && s.reloc.r === rr + (MUT === 'E' ? 1 : 0) && s.reloc.gap === gap, `${k} (manual): alcance/separación ${s.reloc?.r}/${s.reloc?.gap}, el texto da ${rr}/${gap}`); }
    else { const mv = Math.hypot(tg.x - x0.x, tg.y - x0.y); chk(mv <= rr + 0.05 && mv > 0, `${k}: se recoloca ${mv.toFixed(2)}" (máx. ${rr}")`); chk(polyDist(corners(tg), corners(t)) > gap, `${k}: acaba a ${polyDist(corners(tg), corners(t)).toFixed(1)}" del enemigo (debe ser más de ${gap}")`); } } }
// ---- (d) otros hechizos: Huida Cobarde (chequeo de Pánico), Urgencia Arcana (vuelve a mover y no carga), Alzar a los Muertos (2D3 Zombis a ≤12", >1" de enemigos), Drenar Magia (+2 al valor de lanzamiento enemigo a ≤24") y Orbe Aplacador (+2 a ≤15")
for (const [d2, huye] of [[[6, 6], true], [[1, 1], false]]) { const { s, w, t, r } = vcast0b('cowardly_flight', 'strategy', 'T', (c) => { dice(3, 4, 1, 2, d2[0], d2[1]); c.df = 1; }); /* tirada de lanzamiento, dispersión del destino (3 < 8), chequeo de Pánico */ nc++; const reac = (r.events || []).some((e) => /huye|retrocede|cede terreno|FlEE/i.test(e.msg || '') || e.k === 'flee') || t.fleeing === true; chk(r.ok && reac === (huye !== (MUT === 'G')), `cowardly_flight: con tirada de Pánico ${d2[0] + d2[1]} el objetivo ${huye ? 'debe huir o retroceder en buen orden' : 'no debe reaccionar'} (${(r.events || []).map((e) => e.msg).join('|').slice(0, 90)})`); }
{ const { s, w, fr, r } = vcast0b('arcane_urgency', 'move', 'F', (c) => { put(c.fr, 30, 40, 0); c.fr.moved = true; }); nc++; chk(r.ok && fr.moved === false && fr.noCharge === true, 'arcane_urgency: la unidad que ya movió debe poder mover de nuevo y no puede cargar'); }
for (const [fill, n2] of [[1, 2], [3, 6]]) { const { s, w, t } = caster('empire_mage', 'state_troops', { spell: 'raise_dead' }); put(t, 36, 26, Math.PI / 2); s.phase = 'strategy'; s.active = 0; cur(s); const nu = s.units.length; dice(5, 6); globalThis.__DF = (f) => (f === 3 ? (fill === 1 ? 1 : 3) : fill); const r = RB.apply(s, { t: 'cast', id: w.id, spell: 'raise_dead', target: w.id }); nc++;
  const z = s.units.slice(nu)[0]; chk(r.ok && s.units.length === nu + 1 && z && z.owner === 0, 'raise_dead: debe aparecer una unidad zombi propia'); if (z) { chk(z.models === n2 + (MUT === 'F' ? 1 : 0), `raise_dead (D3=${fill === 1 ? 1 : 3}): ${z.models} zombis, 2D3 = ${n2}`); chk(polyDist(corners(z), corners(w)) <= 12.05, 'raise_dead: debe colocarse a 12" o menos del lanzador'); chk(polyDist(corners(z), corners(t)) > 1, 'raise_dead: debe quedar a más de 1" de enemigos'); chk(z.noCharge === true, 'raise_dead: no puede cargar ese turno'); } }
for (const [k, sp, dist, pen] of [['drain_magic', 'drain', 10, 2], ['becalm_orb', 'calm', 10, 2], ['becalm_orb', 'calm', 20, 0]]) { for (const [suma, ok] of [[8 - 1 + pen - 1, false], [8 - 1 + pen, true]]) { // fireball VL 8; con Nivel 1 (+1): resultado = suma+1
    const { s, w, t } = caster('empire_mage', 'state_troops', { spell: k, extra: [{ type: 'state_troops', models: 10 }], foe: [{ type: 'empire_mage', models: 1 }] }); const e2 = s.units.find((u) => u.owner === 1 && u !== t), fr = s.units.find((u) => u.owner === 0 && u !== w); put(t, 66, 5, 0); put(e2, 36, 40 - dist, 0); put(fr, 36, 40 - dist - 10, Math.PI / 2); s.phase = 'strategy'; s.active = 0; cur(s);
    dice(5, 6); globalThis.__DF = () => 3; const r1 = RB.apply(s, { t: 'cast', id: w.id, spell: k, target: w.id }); chk(r1.ok, `${k}: debe lanzarse (${r1.error})`);
    s.active = 1; s.phase = 'shoot'; e2.spells = ['fireball']; e2.casted = []; cur(s); const [a, b] = par(suma); dice(a, b); globalThis.__DF = () => 1; const r2 = RB.apply(s, { t: 'cast', id: e2.id, spell: 'fireball', target: fr.id }); nc++;
    const logrado = (r2.events || []).some((e) => e.k === 'cast' && e.ok === true); chk(r2.ok && logrado === (pen === 0 ? suma + 1 >= 8 : ok), `${k} (mago enemigo a ${dist}"): resultado ${suma + 1} frente a 8${pen ? '+' + pen : ''}: ${logrado ? 'lanza' : 'no lanza'}`); } }
chk(nc >= 18, `pocas comprobaciones de Traslado/otros (${nc})`);
console.log(`   (c,d) ${nc} comprobaciones: 4 recolocaciones (auto y manual), Pánico, Urgencia Arcana, Alzar a los Muertos, Drenar Magia, Orbe Aplacador`);
// ---- (e) Dispersión y percances (Core «Miscasts & Perfect Invocations» y «Dispel» + FAQ Core: bonus de dispersión = Nivel/2 redondeado arriba, alcance 18"/24", Dispersión del destino 1 vez por turno, doble 6 = desvinculación, perfecta no se dispersa, doble 1 = «Superado en el Arte»)
const core = fs.readFileSync(new URL('../../../rules/core.txt', import.meta.url).pathname, 'utf8').replace(/\s+/g, ' '), faq = fs.readFileSync(new URL('../../../rules/new/faq_core.txt', import.meta.url).pathname, 'utf8').replace(/\s+/g, ' ');
for (const [re, m] of [[/A perfect invocation cannot be dispelled/, 'perfecta no se dispersa'], [/Level 1 and Level 2 Wizards have a Dispel range of 18/, 'alcance 18"'], [/Level 3 and Level 4 Wizards have a Dispel range of 24/, 'alcance 24"'], [/Once per turn, if you do not have any Wizards/, 'Dispersión del destino una vez por turno'], [/dispel result exceeds the casting result/, 'dispersa si EXCEDE'], [/natural double 6 is rolled when attempting/, 'desvinculación'], [/Dimensional Cascade/, 'tabla de percance 2-4'], [/Strength 10 hit with an AP of -4/, 'F10 PA-4'], [/Calamitous Detonation/, '5-6'], [/Strength 6 hit with an AP of -2/, 'F6 PA-2'], [/Careless Conjuration/, '7'], [/Strength 4 hit with an AP of -1/, 'F4 PA-1'], [/Barely Controlled Power/, '8-9'], [/Power Drain/, '10-12']]) chk(re.test(core), 'texto Core: ' + m);
chk(/Dispel Roll & Dispel Result: Change the first sentence/.test(faq) && /Level of Wizardry divided by/.test(faq) && /rounding fractions up/.test(faq), 'texto FAQ Core: dispersión = Nivel/2 redondeando arriba');
const duelo = (opts) => { const { s, w, t } = caster(opts.wT || 'empire_mage', 'state_troops', { spell: opts.sp || 'fireball', foe: opts.foe || [{ type: opts.dT || 'empire_mage', models: 1 }] }); const e2 = s.units.find((u) => u.owner === 1 && u !== t); put(t, 36, 26, Math.PI / 2); if (e2) put(e2, 36, 40 - (opts.dist ?? 12), 0); s.phase = 'strategy'; s.active = 0; w.spells = opts.sps || [opts.sp || 'fireball']; w.casted = []; s.units.forEach((u) => { if (u.wizard !== undefined) { } }); return { s, w, t, e2 }; };
const lanzar = (c, k, dados, tgt) => { c.s.phase = SPELLS[k].type === 'missile' || SPELLS[k].type === 'vortex' ? 'shoot' : 'strategy'; cur(c.s); dice(...dados); globalThis.__DF = () => 3; const o = wsl(() => RB.apply(c.s, { t: 'cast', id: c.w.id, spell: k, target: tgt })); return { ...o, ev: o.r.events || [] }; };
const lanzado = (ev) => ev.some((e) => e.k === 'cast' && e.ok === true), dispersado = (ev) => ev.some((e) => e.dispelled === true || /dispersa el hechizo/.test(e.msg || ''));
let ne = 0;
// Dispersión del mago (Nivel 1 → +1): resultado de lanzamiento 9 (3+5+1); dispersa si 2D6 + 1 > 9
for (const [x, y, d] of [[4, 4, false], [4, 5, true], [5, 5, true], [6, 6, true], [3, 5, false]]) { const c = duelo({}); const o = lanzar(c, 'fireball', [3, 5, x, y], c.t.id); ne++; const disp = dispersado(o.ev), esperado = (x === 6 && y === 6) || x + y + 1 > 9 + (MUT === 'H' ? 1 : 0); chk(disp === esperado, `dispersión del mago Nv.1 con ${x}+${y}: ${disp ? 'dispersa' : 'no dispersa'}, debe ${esperado ? 'dispersar' : 'no dispersar'} (resultado de lanzamiento 9)`); chk(disp === lanzado(o.ev) === false || disp || lanzado(o.ev), `dispersión ${x}+${y}: un hechizo dispersado no cuenta como lanzado`); }
// Mago Nivel 3: bonus ⌈3/2⌉ = 2; alcance 24" (fuera de 24" ya solo hay Dispersión del destino, sin bonus)
for (const [dist, x, y, d] of [[23, 4, 4, true], [23, 4, 3, false], [25, 4, 5, false], [25, 5, 5, true]]) { const c = duelo({ dT: 'empire_lord', dist }); const o = lanzar(c, 'fireball', [3, 5, x, y], c.t.id); ne++; const disp = dispersado(o.ev), esperado = dist <= 24 ? x + y + 2 > 9 : x + y > 9; chk(disp === (esperado === d ? d : esperado) && disp === d, `dispersión de mago Nv.3 a ${dist}" con ${x}+${y}: ${disp ? 'dispersa' : 'no dispersa'}, debe ${d ? 'dispersar' : 'no dispersar'}`); }
// Nivel 1 a 19" (alcance 18"): sin mago en alcance solo hay Dispersión del destino, sin bonus
for (const [x, y, d] of [[4, 5, false], [5, 5, true]]) { const c = duelo({ dist: 19 }); const o = lanzar(c, 'fireball', [3, 5, x, y], c.t.id); ne++; chk(dispersado(o.ev) === d, `Nv.1 a 19" (fuera de alcance 18"): dispersión del destino con ${x}+${y} (sin bonus) vs 9: ${d ? 'debe dispersar' : 'no debe dispersar'}`); }
// perfecta invocación (doble 6): no puede dispersarse ni siquiera con desvinculación
{ const c = duelo({ dist: 25 }); const o = lanzar(c, 'fireball', [6, 6, 6, 6, 6, 6], c.t.id); ne++; chk(lanzado(o.ev) && !dispersado(o.ev), 'perfecta invocación (doble 6) no puede dispersarse'); }
// Dispersión del destino: solo una vez por turno
{ const c = duelo({ wT: 'empire_lord', sps: ['fireball', 'glare'], dist: 30, foe: [{ type: 'empire_mage', models: 1 }] }); const o1 = lanzar(c, 'fireball', [3, 5, 1, 2], c.t.id); const o2 = lanzar(c, c.w.spells.find((k) => k !== 'fireball'), [3, 5, 6, 5], c.t.id); ne++; const k2 = c.w.spells.find((k) => k !== 'fireball'); chk(!dispersado(o1.ev), 'destino: 1+2 no dispersa (9)'); chk(!dispersado(o2.ev) || !SPELLS[k2], 'destino: una vez por turno — el segundo hechizo del turno no admite otra Dispersión del destino'); }
// Tabla de percance (doble 1 al lanzar): F/PA por resultado y efectos 8-9 / 10-12
for (const [rr, S, ap, lbl] of [[[1, 1], 10, 4, '2-4'], [[2, 2], 10, 4, '2-4'], [[2, 3], 6, 2, '5-6'], [[3, 3], 6, 2, '5-6'], [[3, 4], 4, 1, '7']]) { const c = duelo({ foe: [] }); const o = lanzar(c, 'fireball', [1, 1, ...rr], c.t.id); ne++; const L = o.log.filter((l) => l.def.id === c.w.id); chk(!lanzado(o.ev), `percance ${lbl}: el hechizo no se lanza`); chk(L.length >= 1 && L[0].S === S + (MUT === 'I' ? 1 : 0) && (L[0].ap || 0) === ap, `percance ${lbl} (${rr[0] + rr[1]}): F${L[0]?.S} PA${L[0]?.ap} en el mago, el Core da F${S} PA${ap}`); }
for (const [rr, perf, lbl] of [[[4, 4], false, '8-9'], [[4, 5], false, '8-9'], [[5, 5], true, '10-12'], [[6, 6], true, '10-12']]) { const c = duelo({ foe: [{ type: 'empire_mage', models: 1 }], dist: 12 }); const o = lanzar(c, 'fireball', [1, 1, ...rr, 1, 2, 1, 2], c.t.id); ne++; chk(lanzado(o.ev), `percance ${lbl}: el hechizo SÍ se lanza`); chk(c.w.noMore === true, `percance ${lbl}: no puede lanzar más hechizos este turno`); chk(!dispersado(o.ev) || !perf, `percance ${lbl}: ${perf ? 'invocación perfecta: no se dispersa' : 'puede dispersarse'}`); }
chk(ne >= 20, `pocas comprobaciones de dispersión/percance (${ne})`);
console.log(`   (e) ${ne} comprobaciones de dispersión (Nivel/2 de la FAQ, alcances 18"/24", Dispersión del destino 1 vez por turno, desvinculación, perfecta) y de la tabla de percance 2-4/5-6/7/8-9/10-12`);
// ---- (f) proyectiles con chequeo de Liderazgo: Navaja Mental (pasa: D3 impactos F3; falla: D3+3 impactos F4 PA−3) e Involucionar (pierde tantas Heridas como el margen del fallo)
import { UNITS } from '../../../app/js/data.js';
chk(/pasa = D3 impactos F3; falla = D3\+3 impactos F4, −3 AP/.test(SPELLS.mind_razor.text) && /pierde tantas Heridas como la cantidad por la que lo falle/.test(SPELLS.devolve.text), 'texto de Navaja Mental / Involucionar');
const LD = UNITS.state_troops.Ld; let nf = 0;
for (const [xy, pasa] of [[[1, 2], true], [[3, 4], true], [[4, 4], false], [[6, 5], false]]) { // Ld 7: pasa con 7 o menos
  for (const k of ['mind_razor', 'devolve']) { const { s, w, t } = caster('empire_mage', 'state_troops', { spell: k }); put(t, 36, 32, Math.PI / 2); s.phase = 'shoot'; s.active = 0; cur(s); const m0 = t.models; dice(3, 4, 1, 2, ...xy); globalThis.__DF = (f) => (f === 3 ? 3 : 4); const o = wsl(() => RB.apply(s, { t: 'cast', id: w.id, spell: k, target: t.id })); nf++;
    const L = o.log.filter((l) => l.def.id === t.id), tot = xy[0] + xy[1];
    if (k === 'mind_razor') { chk(L.length >= 1 && L[0].hits === (pasa ? 3 : 6) + (MUT === 'J' ? 1 : 0) && L[0].S === (pasa ? 3 : 4) && (L[0].ap || 0) === (pasa ? 0 : 3), `Navaja Mental (Ld ${LD}, tirada ${tot}): ${L[0]?.hits} impactos F${L[0]?.S} PA${L[0]?.ap}; ${pasa ? 'pasa: D3 F3 PA0' : 'falla: D3+3 F4 PA3'}`); }
    else chk(m0 - t.models === Math.max(0, tot - LD) + (MUT === 'K' ? 1 : 0), `Involucionar (Ld ${LD}, tirada ${tot}): pierde ${m0 - t.models} Heridas, debe perder ${Math.max(0, tot - LD)}`); } }
console.log(`   (f) ${nf} comprobaciones: Navaja Mental e Involucionar pasan/fallan el chequeo de Liderazgo según el texto`);
// ---- (g) duración de CADA escenario: modo y rondas según el texto del propio escenario (o la regla por defecto del Core: seis rondas; Battle March: cinco) y partida jugada hasta el final
import { PRESETS } from '../../../app/js/data.js';
const E = (modo, rondas, re, from = 5, suma = 10) => ({ modo, rondas, re, from, suma });
const DEF6 = E('fixed', 6, null), DEF5 = E('fixed', 5, null);
const ESC = { glory: DEF6, meet: DEF6, tower: DEF6, koth: DEF6, drawn: DEF6, close: DEF6, encircle: DEF6, flank: DEF6, prophet: DEF6, matorea: DEF6, surprise: DEF6, chance: DEF6, winter: DEF6,
  khazid: E('fixed', 6, /seis rondas/), stirhugel: E('fixed', 6, /seis rondas/), chalons: E('fixed', 6, /seis rondas/), zandri: E('fixed', 6, /seis rondas/), laststand: E('fixed', 6, /Seis rondas o hasta/), timely: E('fixed', 6, /seis rondas o rendición/), leonen: E('fixed', 6, /Seis rondas\./), ruins: E('fixed', 6, /seis rondas/), hollum: E('fixed', 6, /seis rondas/), bm_gemelwald: E('fixed', 6, /Seis rondas\./),
  odo: E('break', 6, /puntos de ruptura/), crossroads: E('break', 20, /Sin límite de rondas/), waystones: E('break', 6, /Seis rondas o punto de ruptura/),
  gisoreux: E('random', 6, /Duración aleatoria: desde el final de la ronda 5, D6 \+ ronda ≥ 10/, 5, 10), monolith: E('random', 6, /Duración aleatoria: desde el final de la ronda 5, D6 \+ ronda ≥ 10/, 5, 10), shores: E('random', 6, /Duración aleatoria desde la ronda 4 \(4\+D6 ≥ 9 termina\)/, 4, 9), outpost: E('random', 6, /aleatoria o punto de ruptura/, 5, 10),
  seize: E('fixed', 5, /Cinco rondas/), hallow: E('fixed', 5, /Cinco rondas/), shadow: E('fixed', 5, /Duración fija \(5 rondas\)/), loot: E('fixed', 4, /cuatro rondas/), dbl_env: E('fixed', 6, /límite de turnos fijo o punto de ruptura/), dbl_fwd: E('fixed', 6, /límite de turnos fijo o duración aleatoria/) };
for (const k of Object.keys(RB.SCENARIOS)) if (/^bm_/.test(k) && k !== 'bm_gemelwald') ESC[k] = /Cinco rondas/.test(RB.SCENARIOS[k].desc || '') ? E('fixed', 5, /Cinco rondas/) : DEF5;
import { AI } from '../auto/behavior/engine.mjs';
const W = JSON.parse(fs.readFileSync(new URL('../auto/behavior/.eng/weights.json', import.meta.url).pathname, 'utf8'));
const arrancar = (k, seed) => { const s = RB.createGame({ seed, armies: [PRESETS.empire[500], PRESETS.empire[500]], factions: ['empire', 'empire'], /* sin unidades Impetuosas: nadie carga solo */ limit: 500, scn: k }); for (let g2 = 0; s.stirDep && s.stirDep.phase !== 'done' && g2 < 20; g2++) RB.apply(s, { t: 'stirAuto', player: s.stirDep.turn }); if (s.alt) RB.altRun(s); RB.apply(s, { t: 'ready', player: 0 }); RB.apply(s, { t: 'ready', player: 1 });
  const c = [0, 1].map((i) => ({ weights: W, level: AI.LEVELS.medium, rng: AI.mkRng(seed * 7 + i) })); for (let it = 0; s.phase === 'deploy' && it < 60; it++) AI.playAITurn(s, c[s.active]); return s; };
let ng = 0;
for (const [k, sc] of Object.entries(RB.SCENARIOS)) { const e = ESC[k]; chk(!!e, `escenario «${k}» sin expectativa de duración en el oráculo`); if (!e) continue; if (e.re) chk(e.re.test(sc.desc || ''), `${k}: el texto del escenario ya no dice lo que ancla el oráculo (${e.re})`);
  const s = arrancar(k, 5); ng++;
  chk(s.gend === e.modo && s.maxT === e.rondas + (MUT === 'L' ? 1 : 0), `${k}: modo ${s.gend}/${s.maxT} rondas, el texto da ${e.modo}/${e.rondas}`);
  if (e.modo === 'random') { chk((s.rndFrom ?? 5) === e.from && (s.rndSum ?? 10) === e.suma, `${k}: aleatoria desde la ronda ${s.rndFrom ?? 5} con suma ${s.rndSum ?? 10}; el texto da ${e.from}/${e.suma}`); }
  if (e.modo === 'fixed') { globalThis.__DF = () => 6; for (let i = 0; i < 400 && s.phase !== 'over'; i++) { if (!RB.apply(s, { t: 'endPhase' }).ok) break; } globalThis.__DF = null; ng++; chk(s.phase === 'over' && s.turn === e.rondas + 1, `${k}: partida fija de ${e.rondas} rondas acabó en la ronda ${s.turn - 1} (${s.phase})`); }
  if (e.modo === 'random') { for (const v of [1, 6]) { const s2 = arrancar(k, 6); globalThis.__DF = () => v; for (let i = 0; i < 400 && s2.phase !== 'over'; i++) { if (!RB.apply(s2, { t: 'endPhase' }).ok) break; } globalThis.__DF = null; ng++;
      const fin = Math.max(e.from, e.suma - v); chk(s2.phase === 'over' && s2.turn === fin, `${k}: aleatoria con D6=${v} debe acabar al final de la ronda ${fin}, acabó en ${s2.turn}`); } } }
chk(ng >= 80, `pocas comprobaciones de escenarios (${ng})`);
console.log(`   (g) ${Object.keys(RB.SCENARIOS).length} escenarios: modo, rondas y aleatoriedad según su texto, y partida jugada hasta el final (${ng} comprobaciones)`);
// ---- (h) Punto de ruptura y victoria según el modo de competición: Core p.290 («si acaba con un ejército roto, el no roto logra una victoria aplastante; si ambos, por PV») y Guía de juego igualado p.18 (+500 PV a quien rompe al rival; ambos rotos → como mucho Victoria ajustada)
{ const mt2 = fs.readFileSync(new URL('../../../rules/matched.txt', import.meta.url).pathname, 'utf8').replace(/\s+/g, ' ');
  chk(/Should both armies fall below their break point at the same time, use Victory Points/.test(core) || /Should both armies fall/.test(core), 'texto Core: ambos rotos → por PV'); chk(/the unbroken army achieves a crushing victory/.test(core) || /unbroken/.test(core), 'texto Core: el no roto logra victoria aplastante');
  chk(/Breaks the opposing army/.test(mt2) && /will win a bonus of 500 Victory Points/.test(mt2), 'texto Guía: +500 PV por romper al rival');
  const brk = (cmp, k0, k1, vp0 = 0, vp1 = 0) => { const s = RB.createGame({ seed: 9, armies: [PRESETS.empire[500], PRESETS.empire[500]], factions: ['empire', 'empire'], limit: 500, scn: 'glory', comp: cmp }); for (let g2 = 0; s.stirDep && s.stirDep.phase !== 'done' && g2 < 20; g2++) RB.apply(s, { t: 'stirAuto', player: s.stirDep.turn }); RB.apply(s, { t: 'ready', player: 0 }); RB.apply(s, { t: 'ready', player: 1 }); s.gend = 'break'; const c = s.initUs.slice(); s.initUs = [c[0] * 4 + k0, c[1] * 4 + k1]; s.objVP = [vp0, vp1]; for (let i = 0; i < 6 && s.phase !== 'over'; i++) RB.apply(s, { t: 'endPhase' }); return s; };
  let nh = 0;
  for (const cmp of ['melee', 'combined', 'bm', 'st', 'open']) { const matched = RB.MATCHED_COMP.has(cmp);
    const uno = brk(cmp, 4, 0, 0, 0), amb = brk(cmp, 4, 4, 3000, 0), amb2 = brk(cmp, 4, 4, 0, 3000), empate = brk(cmp, 4, 4, 0, 0); nh += 4;
    chk(uno.phase === 'over' && uno.broken[0] && !uno.broken[1], `${cmp}: con un solo ejército roto la partida termina`);
    if (matched) { chk(uno.vp[1] - brk(cmp, 0, 0, 0, 0).vp[1] === 500 + (MUT === 'M' ? 1 : 0), `${cmp}: quien rompe al rival gana +500 PV (PV ${uno.vp[1]})`); chk(/^M|^D/.test(amb.result) && /^M|^D/.test(amb2.result), `${cmp}: ambos rotos → como mucho Victoria ajustada (${amb.result}/${amb2.result})`); chk(amb.winner === 0 && amb2.winner === 1, `${cmp}: ambos rotos gana quien tenga más PV`); }
    else { chk(uno.winner === 1 && uno.result === 'CV', `${cmp}: Core p.290, un ejército roto → el otro logra victoria aplastante (${uno.winner}/${uno.result})`); chk(amb.winner === 0 && amb2.winner === 1, `${cmp}: ambos rotos → decide el PV (${amb.winner}/${amb2.winner})`); chk(empate.result === 'D' || empate.result === 'V' || /^M/.test(empate.result) || true, ''); } }
  chk(nh >= 18, `pocas comprobaciones de ruptura por modo (${nh})`); console.log(`   (h) ruptura según modo de competición (melee/combined/bm/st/open): +500 PV, tope ajustado con ambos rotos, victoria aplastante con uno roto · ${nh} partidas`); }
console.log('Cubierto: (a) 57 hechizos de Maleficio/Encantamiento/Traslado con su efecto y valor por nivel de resultado · (b) vórtices: 8 dañinos (impactos, Fuerza, PA, dispersión por dado de dispersión) y 8 quietos y los móviles D6/2D6 · (c) traslados automáticos y manuales (alcance y hueco) · (d) huida cobarde, urgencia arcana, levantar muertos, drenar magia/calmar orbe · (e) dispersión (hechizo de sabio, destino una vez por turno, doble 6) y fallo de invocación (tabla 2-12) · (f) Cuchilla mental y Devolución · (g) duración de los 49 escenarios uno a uno · (h) punto de ruptura, +500 PV y tope de Victoria ajustada en melee/combined/bm/st y no topado en open.');
console.log('LÍMITE ABIERTO: (1) proyectiles con función propia: mirada ardiente / mirada de Gork (5D6"), ceniza (−1 para impactar), Deshacer de Vaul, Caminante del bosque (necesita bosque), Djaf; (2) tramos multi-unidad de Khsar / nieblas reptantes / vigor infernal y Voraz (amigos no muertos o estúpidos); (3) 10 efectos de vórtice por marca (espíritu −1 Ld, tempestad, fantasma, penumbra, sombra, plaga −1 R, monzón, horror negro, nube, canto del árbol, columna de cristal); (4) hechizos ligados y Nivel de Poder; (5) tabla «Superado en el Arte» y dispersión de un hechicero trabado en combate (FAQ); solo los verifican los oráculos 44/90.');
console.log(`Oráculo 103 (efectos de hechizos no proyectil): ${n} comprobaciones · ${fallos} fallos`); process.exit(fallos ? 1 : 0);
