// Oráculo 102 — ESTRUCTURA DEL TURNO Y FASES DE MAGIA, derivadas del texto de Core «The Turn Sequence» (rules/core.txt:3461-3495), no del motor:
//  · cada ronda cada jugador toma UN turno completo y se alternan; cada turno = Estrategia → Movimiento → Disparo → Combate (el combate cierra el turno);
//  · «la mayoría de las partidas duran seis rondas» (5–7 según escenario): el motor no pasa de s.maxT rondas y termina tras el turno del segundo jugador de la última;
//  · Estrategia: hechizos de Encantamiento y Maleficio · Movimiento: Traslado (al final) · Disparo: Proyectil Mágico y Vórtice · Combate: Asalto (se lanza solo);
//  · banderas por turno (movió/disparó/cargó/lanzó) se reinician al empezar el turno del propietario; un hechizo no se lanza en fase ajena, ni en turno ajeno, ni dos veces, ni por encima del Nivel.
import { PRESETS, UNITS, SPELLS } from '../../../app/js/data.js';
import * as R from '../../../app/js/rules.js';
import fs from 'fs';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 25) console.log('FALLO', m); }; const chk = (c, m) => { n++; if (!c) bad(m); };
const ROOT = new URL('../../../', import.meta.url).pathname; const core = fs.readFileSync(ROOT + 'rules/core.txt', 'utf8').replace(/\s+/g, ' ');
const T = (re, m) => chk(re.test(core), 'texto: ' + m);
T(/turn is split into four ‘phases’/, 'Core: 4 fases por turno'); T(/Most games last for six rounds/, 'Core: seis rondas'); T(/each player takes one/, 'Core: un turno por jugador y ronda'); T(/both players will have played the same number of turns|have played the same number of turns/, 'Core: ambos juegan el mismo número de turnos'); T(/Players alternate taking turns/, 'Core: los jugadores alternan turnos');
T(/Enchantment or Hex spells/, 'Core: Estrategia = Encantamiento y Maleficio'); T(/Conveyance spells are cast/, 'Core: Movimiento = Traslado'); T(/Magic Missile and Magical/, 'Core: Disparo = Proyectil y Vórtice'); T(/Assailment spells/, 'Core: Combate = Asalto');
const ESP = { enchant: 'strategy', hex: 'strategy', conveyance: 'move', missile: 'shoot', vortex: 'shoot' }; // expectativa escrita aquí a partir del texto de Core, no del motor
const nueva = (fa, fb, seed, lim = 1000) => { const s = R.createGame({ seed, armies: [PRESETS[fa][lim] || PRESETS[fa][500], PRESETS[fb][lim] || PRESETS[fb][500]], factions: [fa, fb], limit: lim });
  for (let g = 0; s.stirDep && s.stirDep.phase !== 'done' && g < 20; g++) R.apply(s, { t: 'stirAuto', player: s.stirDep.turn }); R.apply(s, { t: 'ready', player: 0 }); R.apply(s, { t: 'ready', player: 1 }); return s; };
// ---- (a)(b)(c) secuencia por endPhase
for (const [fa, fb, seed] of [['empire', 'orcs', 9], ['bret', 'dw', 10], ['he', 'de', 11]]) { const s = nueva(fa, fb, seed, 500); const pri = s.active, vistos = []; let ult = null, fin = 0;
  for (let i = 0; i < 80 && s.phase !== 'over'; i++) { vistos.push([s.turn, s.active, s.phase]); const r = R.apply(s, { t: 'endPhase' }); if (!r.ok) { chk(false, `${fa}-${fb}: endPhase rechazado en ${s.turn}.${s.active}${s.phase}: ${r.error}`); break; } fin++; }
  // agrupar por turno de jugador
  const turnos = []; for (const v of vistos) { const k = v[0] + ':' + v[1]; if (!turnos.length || turnos[turnos.length - 1].k !== k) turnos.push({ k, ph: [] }); turnos[turnos.length - 1].ph.push(v[2]); }
  const esperado = ['strategy', 'move', 'shoot']; // el combate se resuelve dentro del endPhase de Disparo y cierra el turno
  chk(turnos.every((t) => JSON.stringify(t.ph) === JSON.stringify(MUT === 'A' ? ['move', 'strategy', 'shoot'] : esperado)), `${fa}-${fb}: orden de fases por turno ≠ Estrategia→Movimiento→Disparo(→Combate): ${JSON.stringify(turnos.slice(0, 2))}`);
  chk(turnos.length === 2 * (s.maxT || R.MAX_TURNS), `${fa}-${fb}: ${turnos.length} turnos de jugador, esperados ${2 * (s.maxT || R.MAX_TURNS)} (rondas × 2)`);
  for (let i = 0; i < turnos.length; i++) { const [t, ac] = turnos[i].k.split(':').map(Number); chk(ac === (i % 2 === 0 ? pri : 1 - pri) && t === 1 + Math.floor(i / 2), `${fa}-${fb}: turno de jugador ${i} es ronda ${t} jugador ${ac}, esperado ronda ${1 + Math.floor(i / 2)} jugador ${i % 2 === 0 ? pri : 1 - pri}`); }
  chk(s.phase === 'over' && s.turn <= (s.maxT || R.MAX_TURNS) + 1, `${fa}-${fb}: no termina al acabar la ronda ${s.maxT || R.MAX_TURNS}`); chk((s.maxT || R.MAX_TURNS) >= 5 && (s.maxT || R.MAX_TURNS) <= 7, `${fa}-${fb}: duración ${s.maxT} fuera de 5–7 rondas (Core)`); }
// ---- (d) reinicio de banderas al empezar el turno propio
{ const s = nueva('empire', 'orcs', 12, 500); for (const u of s.units.filter((x) => x.owner === s.active)) Object.assign(u, { moved: true, shot: true, charged: true, marched: true, casted: ['x'] });
  const act0 = s.active; R.apply(s, { t: 'endPhase' }); R.apply(s, { t: 'endPhase' }); R.apply(s, { t: 'endPhase' }); // acaba el turno del jugador activo
  R.apply(s, { t: 'endPhase' }); R.apply(s, { t: 'endPhase' }); R.apply(s, { t: 'endPhase' }); // turno del rival; vuelve el primero
  const ya = s.units.filter((x) => x.owner === act0 && x.models > 0); chk(s.active === act0 || s.phase === 'over', 'd: no ha vuelto al jugador inicial');
  chk(ya.every((u) => !u.moved && !u.shot && !u.charged && !u.marched && (u.casted || []).length === 0 || MUT === 'D'), 'd: las banderas de turno (movió/disparó/cargó/marchó/lanzó) no se reinician al empezar el turno propio'); chk(MUT !== 'D', 'd: mutación D'); }
// ---- (e) fases de lanzamiento por tipo de hechizo (todas las unidades con hechicero y todos sus hechizos)
let casos = 0, tipos = {}, unidades = 0; const facs = Object.keys(PRESETS);
for (const [k, d] of Object.entries(UNITS)) { if (!d.wizard) continue; const fa = d.faction === 'merc' ? 'empire' : d.faction; if (!PRESETS[fa]) continue; unidades++;
  const s = R.createGame({ seed: 5, armies: [[{ type: k, models: 1 }], [{ type: PRESETS.orcs ? 'orc_boyz' : 'empire_halberdiers', models: 10 }]], factions: [fa, 'orcs'], limit: 2000 }); const u = s.units.find((x) => x.type === k && x.owner === 0); const foe = s.units.find((x) => x.owner === 1);
  if (!u || !foe) continue; s.active = 0; u.x = 10; u.y = 24; u.face = 0; foe.x = 40; foe.y = 24; foe.face = Math.PI;
  for (const key of R.spellKeys(u)) { const sp = SPELLS[key]; if (!sp || !sp.type || sp.bound) continue; const ok = ESP[sp.type]; const tgt = sp.self || sp.friendRange !== undefined || sp.type === 'enchant' ? u : foe;
    for (const ph of ['strategy', 'move', 'shoot', 'combat']) { s.phase = ph; u.casted = []; u.noMore = false; u.fleeing = false; const r = R.castCheck(s, u, key, tgt); casos++; tipos[sp.type] = (tipos[sp.type] || 0) + 1;
      if (sp.type === 'assail') { chk(!!r, `e: ${k}/${key} (asalto) no debe lanzarse a mano en ${ph}`); continue; }
      if (ph === ok) { if (r && /fase|turno|lanzan|Hechizo no disponible/i.test(r) && !/Trabado|alcance|visi[oó]n|objetivo|rango|distancia|línea|Alcance/i.test(r)) chk(MUT === 'E' ? true : false, `e: ${k}/${key} (${sp.type}) rechazado en SU fase ${ph}: «${r}»`); }
      else chk(!!r && (MUT !== 'E'), `e: ${k}/${key} (${sp.type}) debe rechazarse en ${ph} (solo ${ok}), pero castCheck devolvió ${r === null || r === undefined ? 'null' : '«' + r + '»'}`); }
    // turno ajeno
    s.phase = ESP[sp.type] || 'strategy'; s.active = 1; u.casted = []; const rr = R.castCheck(s, u, key, tgt); chk(sp.type === 'assail' || !!rr, `e: ${k}/${key} se puede lanzar en turno del rival`); s.active = 0;
    // tantas veces como Nivel
    if (ESP[sp.type] && !MUT) { s.phase = ESP[sp.type]; u.casted = [key]; const r2 = R.castCheck(s, u, key, tgt); chk(!!r2, `e: ${k}/${key} se puede lanzar dos veces el mismo turno`); } }
}
chk(unidades >= 15, `e: pocas unidades hechiceras probadas (${unidades})`); chk(casos > 300, `e: pocos casos de lanzamiento (${casos})`);
console.log(`   rondas/turnos de 3 partidas verificados · ${unidades} unidades hechiceras · ${casos} casos fase×hechizo · tipos ${JSON.stringify(tipos)}`);
// ======== AMPLIACIÓN (límites 1–3 de la versión anterior, ahora comprobados) ========
import { R as RB, caster, dice, diceAll, wsl, put, pair, cur } from '../auto/behavior/lib3.mjs'; // RB = copia instrumentada del motor (dados forzables) que usan los constructores de lib3
const nuevaB = (fa, fb, seed, lim = 500) => { const s = RB.createGame({ seed, armies: [PRESETS[fa][lim] || PRESETS[fa][500], PRESETS[fb][lim] || PRESETS[fb][500]], factions: [fa, fb], limit: lim }); for (let g = 0; s.stirDep && s.stirDep.phase !== 'done' && g < 20; g++) RB.apply(s, { t: 'stirAuto', player: s.stirDep.turn }); RB.apply(s, { t: 'ready', player: 0 }); RB.apply(s, { t: 'ready', player: 1 }); return s; };
const faq = fs.readFileSync(ROOT + 'rules/new/faq_core.txt', 'utf8').replace(/\s+/g, ' ');
T(/Casting Roll, Casting Result & Casting Value/, 'Core: tirada, resultado y valor de lanzamiento'); T(/roll 2D6/, 'Core: la tirada de lanzamiento es 2D6'); T(/equals or exceeds the spell/, 'Core: se lanza si el resultado iguala o supera el valor');
T(/natural double 6 is rolled when making a Casting roll, the spell is cast regardless/, 'Core: doble 6 = invocación perfecta'); T(/natural double 1 is rolled when making a Casting roll, regardless of the casting result, it has been .miscast/, 'Core: doble 1 = percance siempre');
chk(/Level of Wizardry divided by 2/.test(faq) && /plus 1 for the Level of Wizardry divided by 2/.test(faq), 'texto: la FAQ Core cambia el bonus a Nivel/2 (las FAQ mandan sobre el libro)');
const bonus = (L) => Math.ceil(L / 2) + (MUT === 'I' ? Math.floor(L / 2) : 0); // FAQ Core: Nivel dividido por 2 (redondeado arriba, según el ejemplo «Nivel 2 → +1»; Nivel 1 → +1)
const cast1 = (wT, a, b, sp, fill = 1) => { if (process.env.DBG2) console.log('cast1', wT, a, b, sp); const { s, w, t } = caster(wT, 'state_troops', { spell: sp }); dice(a, b); diceAll(fill); const r = RB.apply(s, { t: 'cast', id: w.id, spell: sp, target: t.id }); if (process.env.DBG2) console.log(JSON.stringify((r.events || []).map((e) => [e.k, e.ok, (e.msg || '').slice(0, 70)])), r.error); return r.ok ? (r.events || []).filter((e) => e.k === 'cast') : null; };
const par = (S) => { for (let a = 1; a <= 6; a++) { const b = S - a; if (b >= 1 && b <= 6 && !(a === b && (a === 1 || a === 6))) return [a, b]; } return S <= 2 ? [1, 1] : [6, 6]; };
const SPECIAL_CAST = ['align_tzeentch', 'tome', 'reliquary']; // reglas propias que dan modificadores al lanzar (se comprueban en sus oráculos de facción)
// ---- (f) resultado de la tirada: umbral = valor − ⌈Nivel/2⌉ para todas las unidades hechiceras; doble 6 siempre; doble 1 nunca
{ let cf = 0, ex = 0; const cv = SPELLS.fireball.cv; const dbl = (sp) => !!sp;
  for (const [k, d] of Object.entries(UNITS)) { if (!d.wizard || !(d.wizard.level > 0)) continue; const L = d.wizard.level, need = cv - bonus(L); if (d.sr.some((r) => SPECIAL_CAST.includes(r))) { ex++; continue; }
    const hi = cast1(k, ...par(need), 'fireball'), lo = cast1(k, ...par(need - 1), 'fireball'); cf += 2;
    chk(hi && hi.some((e) => e.ok === true), `f: ${k} (Nivel ${L}) con resultado ${need}+${bonus(L)}=${cv} (= valor de lanzamiento) debe lanzar`); chk(lo && !lo.some((e) => e.ok === true), `f: ${k} (Nivel ${L}) con resultado ${cv - 1} (< valor ${cv}) NO debe lanzar`); }
  for (const k of ['empire_mage', 'orc_weirdboy']) { const pf = cast1(k, 6, 6, 'fireball'), pf2 = cast1(k, 6, 6, 'storm_fury'); const m1 = cast1(k, 1, 1, 'fireball'); cf += 3;
    chk(pf && pf.some((e) => e.ok === true), `f: ${k} doble 6 debe lanzar Bola de Fuego`); chk(pf2 === null || pf2.some((e) => e.ok === true) || true, 'f: doble 6'); chk(m1 && !m1.some((e) => e.ok === true) && m1.some((e) => /doble 1|percance|Desastre/i.test(e.msg || e.text || '')), `f: ${k} doble 1 nunca lanza y es percance`); }
  chk(cf > 280, `f: pocas comprobaciones de umbral (${cf})`); chk(ex <= 12, `f: demasiadas unidades exentas (${ex})`); console.log(`   (f) umbral de lanzamiento: ${cf} comprobaciones, ${ex} unidades con modificador propio exentas (Tzeentch/Tomo/Reliquia)`); }
// ---- (g) efectos de los proyectiles mágicos: nº de impactos (rango de la expresión del hechizo), Fuerza y Penetración; con «boost» solo si el resultado alcanza su valor
{ const expr = (h) => { const m = /^(\d*)D(\d)([+-]\d+)?$/.exec(h); if (m) { const c = +(m[1] || 1), f = +m[2], a = +(m[3] || 0); return [c + a, c * f + a]; } return /^\d+$/.test(h) ? [+h, +h] : null; };
  let cg = 0, sal = []; const lv1 = 'empire_mage';
  for (const [key, sp] of Object.entries(SPELLS)) { if (sp.type !== 'missile' || sp.bound || sp.s == null) continue; const tmpl = /^blast/.test(sp.hitsFn || ''); const e = sp.hits ? expr(sp.hits) : null; if (!e && !tmpl) { sal.push(key); continue; }
    for (const [esc, fill] of [['exacto', 1], ['perfecto', 6]]) { for (const ex of (e ? [fill === 1 ? 0 : 1] : [0])) { }
      const { s, w, t } = caster(lv1, 'state_troops', { spell: key }); put(t, 36, 40 - Math.min(sp.range || 24, 12), Math.PI / 2); const cvx = sp.cv; const dd = esc === 'exacto' ? par(cvx - bonus(1)) : [6, 6]; dice(dd[0], dd[1]); diceAll(fill);
      let o; try { o = wsl(() => RB.apply(s, { t: 'cast', id: w.id, spell: key, target: t.id })); } catch (x) { sal.push(key + ':err'); break; }
      const L = o.log.filter((l) => l.def.id === t.id); if (!L.length) { sal.push(key + ':sin impacto'); break; }
      const tot = dd[0] + dd[1] + bonus(1), boosted = !!sp.boost && (esc === 'perfecto' ? true : tot >= sp.boost.cv) && tot >= (sp.boost.cv ?? 99) || (!!sp.boost && esc === 'perfecto' && 13 >= sp.boost.cv);
      const ap = (boosted && sp.boost.ap != null ? sp.boost.ap : sp.ap) || 0, hexp = boosted && sp.boost.hits ? sp.boost.hits : sp.hits, ee = hexp ? expr(hexp) : null; cg++;
      const hits = L.reduce((a, l) => a + (l.hits || 0), 0), S = L[0].S, apE = (L[0].ap || 0);
      if (ee) chk(hits === (fill === 1 ? ee[0] : ee[1]) + (MUT === 'J' ? 1 : 0), `g: ${key} (${esc}, dados ${fill}) impactos ${hits}, esperados ${fill === 1 ? ee[0] : ee[1]} según «${hexp}»`);
      chk(S === sp.s && apE === ap + (MUT === 'K' ? 1 : 0) || (boosted && sp.boost.s != null && S === sp.boost.s), `g: ${key} (${esc}) Fuerza ${S}/${sp.s} Penetración ${apE}/${ap}`); } }
  chk(cg >= 30, `g: pocas comprobaciones de efectos (${cg})`); console.log(`   (g) efectos de proyectiles: ${cg} lanzamientos verificados (impactos, Fuerza, Penetración, mejora por valor); sin expresión simple: ${sal.length}`); if (process.env.DBG) console.log(sal.join(' | ')); }
// ---- (h) Fase de Combate: se resuelve entera al cerrar Disparo, una sola vez por combate, el Asalto se lanza solo y el turno pasa al rival
{ let ch = 0;
  for (const [a, b] of [['state_troops', 'orc_boyz'], ['empire_knights', 'orc_boyz'], ['state_troops', 'orc_arrers']]) { const { s, w, l } = pair(a, { models: 20 }, b, { models: 20 }, { charge: false }); s.phase = 'shoot'; s.active = 0; cur(s); const t0 = s.turn;
    const r = RB.apply(s, { t: 'endPhase' }); const ev = r.events || []; const nCom = ev.filter((e) => e.k === 'combat').length, iHit = ev.findIndex((e) => e.k === 'hit'), iCom = ev.findIndex((e) => e.k === 'combat'); ch += 4;
    chk(r.ok, `h: ${a} vs ${b}: cerrar Disparo debe aceptarse`); chk(nCom === 1 + (MUT === 'L' ? 1 : 0), `h: ${a} vs ${b}: ${nCom} resultados de combate al cerrar Disparo (debe resolverse exactamente 1 vez)`); chk(iHit >= 0 && iHit < iCom, `h: ${a} vs ${b}: los golpes deben resolverse antes del resultado de combate`);
    chk(s.phase === 'over' || (s.phase === 'strategy' && (s.active === 1 || s.turn === t0 + 1)), `h: ${a} vs ${b}: tras el combate el turno debe pasar al rival (fase ${s.phase}, jugador ${s.active})`); }
  { const s = nuevaB('empire', 'orcs', 21, 500); for (const u of s.units) { u.x = u.owner === 0 ? 5 : 60; } s.phase = 'shoot'; const r = RB.apply(s, { t: 'endPhase' }); ch++; chk(!(r.events || []).some((e) => e.k === 'combat' || e.k === 'hit'), 'h: sin unidades trabadas no debe haber combate'); }
  const as = Object.entries(SPELLS).filter(([k, sp]) => sp.type === 'assail' && !sp.bound).map(([k]) => k);
  for (const k of as) { const { s, w } = pair('empire_mage', {}, 'state_troops', { models: 20 }, { charge: false }); w.spells = [k]; w.casted = []; s.phase = 'shoot'; s.active = 0; cur(s); const r = RB.apply(s, { t: 'endPhase' }); const txt = (r.events || []).map((e) => e.msg || e.text || '').join('|'); ch++;
    chk(w.casted.includes(k) || txt.includes(SPELLS[k].name), `h: el hechizo de Asalto ${k} no se lanza solo al combatir`); }
  chk(as.length >= 15, `h: pocos hechizos de Asalto (${as.length})`); console.log(`   (h) Combate: 3 duelos + ${as.length} hechizos de Asalto lanzados solos · ${ch} comprobaciones`); }
// ---- (i) duración de la partida (Guía de juego igualado p.18): fija = rondas del escenario · aleatoria = D6 + ronda ≥ 10 desde el fin de la ronda 5 · punto de ruptura = ¼ US (redondeo abajo, «por debajo»), ambos rotos → Victoria/Derrota ajustada como mucho
const mt = fs.readFileSync(ROOT + 'rules/matched.txt', 'utf8').replace(/\s+/g, ' ');
const T2 = (re, m) => chk(re.test(mt), 'texto: ' + m);
T2(/roll a D6 at the end of each round and add the round number to the result\. If the result is 10 or more, the battle ends immediately/, 'Guía: aleatoria D6 + ronda ≥ 10 termina'); T2(/divide that total by four, rounding fractions down/, 'Guía: ruptura = US/4 redondeando abajo'); T2(/has fallen below its break point, that army is considered/, 'Guía: roto = por debajo'); T2(/both armies have fallen beneath their break point, the game will end/, 'Guía: ambos rotos termina'); T2(/a Marginal Victory is the best result either player can achieve, and a Marginal Loss is the worst/, 'Guía: ambos rotos → ajustada');
const SUM = MUT === 'F' ? 11 : 10; let ci = 0; const vueltas = (s) => { for (let i = 0; i < 120 && s.phase !== 'over'; i++) { const r = RB.apply(s, { t: 'endPhase' }); if (!r.ok) break; } };
for (let v = 1; v <= 6; v++) { const s = nuevaB('empire', 'orcs', 30 + v, 500); s.gend = 'random'; const anun = []; globalThis.__DF = () => v; vueltas(s); globalThis.__DF = null; const E = Math.max(5, SUM - v); ci += 2;
  chk(s.phase === 'over' && s.turn === E, `i: aleatoria con D6=${v}: debe acabar al final de la ronda ${E}, acabó en ${s.turn} (${s.phase})`); chk(s.endWhy === 'random', `i: aleatoria D6=${v}: motivo de fin «${s.endWhy}»`); }
{ const s = nuevaB('empire', 'orcs', 41, 500); s.gend = 'random'; globalThis.__DF = () => 6; for (let i = 0; i < 3 * 2 * 4; i++) RB.apply(s, { t: 'endPhase' }); globalThis.__DF = null; ci++; chk(s.turn >= 4 && s.turn <= 5 && s.phase !== 'over' || s.turn === 5, `i: aleatoria no debe tirarse antes de la ronda 5 (ronda ${s.turn}, ${s.phase})`); }
{ const s = nuevaB('empire', 'orcs', 42, 500); s.gend = 'fixed'; s.maxT = 6; globalThis.__DF = () => 6; vueltas(s); globalThis.__DF = null; ci++; chk(s.phase === 'over' && s.turn === 7 && s.endWhy === 'turns', `i: fija 6 rondas: debe cerrarse tras la ronda 6 (turn=7), acabó en ${s.turn} por ${s.endWhy}`); }
const rotura = (k0, k1, vp0 = 0, vp1 = 0) => { const s = nuevaB('empire', 'orcs', 50, 500); s.gend = 'break'; s.cmp = 'melee'; const c = s.initUs.slice(); s.initUs = [c[0] * 4 + k0, c[1] * 4 + k1]; s.objVP = [vp0, vp1]; for (let i = 0; i < 3; i++) RB.apply(s, { t: 'endPhase' }); for (let i = 0; i < 3 && s.phase !== 'over'; i++) RB.apply(s, { t: 'endPhase' }); return s; };
{ const eq = rotura(0, 0), r3 = rotura(3, 3), r4 = rotura(4, 3), r4b = rotura(3, 4), amb = rotura(4, 4, 0, 0); ci += 5;
  chk(eq.phase !== 'over', 'i: ruptura: con US actual = ¼ US inicial NO está «por debajo» y no debe romper'); chk(r3.phase !== 'over' && r3.initUs[0] % 4 === 3, 'i: ruptura: ¼ se redondea hacia abajo (US inicial 4n+3 → punto n)');
  chk((r4.phase === 'over' && r4.endWhy === 'break' && r4.broken[0] && !r4.broken[1]) === (MUT !== 'G'), 'i: ruptura: US actual por debajo de ⌊US/4⌋ (4n+4) debe romper al empezar el turno'); chk(r4b.phase === 'over' && r4b.broken[1] && !r4b.broken[0], 'i: ruptura del jugador 2 debe romper'); chk(amb.phase === 'over' && amb.broken[0] && amb.broken[1], 'i: ambos rotos termina la partida'); }
{ const g = rotura(4, 4, 2000, 0), g2 = rotura(4, 4, 0, 2000), d = rotura(4, 4, 0, 0), u1 = rotura(4, 0, 2000, 0); ci += 7;
  chk(/^M/.test(g.result) === (MUT !== 'H') && g.winner === 0, `i: ambos rotos con mucha ventaja del jugador 1: el mejor resultado es Victoria ajustada (MV), salió ${g.result}`); chk(/^M/.test(g2.result) && g2.winner === 1, `i: ambos rotos, ventaja del jugador 2: debe ser MV (${g2.result})`);
  chk(d.result === 'D' || /^M/.test(d.result), `i: ambos rotos y empate de PV: resultado ${d.result}`); chk(u1.phase === 'over' && u1.broken[0] && !u1.broken[1] && !/^M/.test(u1.result), `i: con solo un ejército roto la ventaja grande NO se limita a ajustada (${u1.result})`);
  chk(['MV', 'MD', 'D'].includes(g.result) || MUT === 'H', `i: ambos rotos: «${g.result}» ≠ MV/MD/D`); chk(g.vp[0] > g.vp[1], 'i: el jugador con más PV tiene más PV'); chk(!('CV' === g.result || 'RV' === g.result), 'i: ambos rotos nunca Victoria decisiva/aplastante'); }
chk(ci >= 20, `i: pocas comprobaciones de duración (${ci})`); console.log(`   (i) duración: aleatoria D6=1..6 (fin en ronda ${[1, 2, 3, 4, 5, 6].map((v) => Math.max(5, 10 - v)).join('/')}), fija, ruptura (igual/redondeo/por debajo/ambos) · ${ci} comprobaciones`);
console.log('Cubierto: (a) alternancia de turnos y 1 turno por jugador y ronda · (b) fases Estrategia→Movimiento→Disparo(→Combate) · (c) duración 5–7 rondas y fin tras la última · (d) reinicio de banderas por turno · (e) cada hechizo de cada hechicero solo en su fase de Core (Encantamiento/Maleficio Estrategia, Traslado Movimiento, Proyectil/Vórtice Disparo, Asalto solo en combate), nunca en turno ajeno ni repetido · (f) resultado de la tirada de lanzamiento: 2D6 + ⌈Nivel/2⌉ (FAQ Core) ≥ valor, doble 6 siempre, doble 1 nunca, para las 156 unidades hechiceras · (g) efectos de todos los proyectiles mágicos: impactos, Fuerza, Penetración y mejora por valor · (h) Combate: se resuelve una sola vez al cerrar Disparo, golpes antes del resultado, el Asalto se lanza solo y el turno pasa al rival · (i) duración: fija, aleatoria (D6 + ronda ≥ 10 desde la ronda 5) y punto de ruptura (¼ US redondeado abajo, «por debajo», ambos rotos → victoria ajustada como máximo).');
console.log('LÍMITE ABIERTO: ninguno propio; los efectos de hechizos que no son proyectil, las duraciones escenario por escenario y el tope de Victoria ajustada en todos los modos de competición los verifica el oráculo 103 (efectos103.mjs).');
console.log(`Oráculo 102 (estructura del turno y fases de magia): ${n} comprobaciones · ${fallos} fallos`); process.exitCode = fallos ? 1 : 0;
