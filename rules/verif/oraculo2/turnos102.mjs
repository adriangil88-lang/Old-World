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
console.log('Cubierto: (a) alternancia de turnos y 1 turno por jugador y ronda · (b) fases Estrategia→Movimiento→Disparo(→Combate) · (c) duración 5–7 rondas y fin tras la última · (d) reinicio de banderas por turno · (e) cada hechizo de cada hechicero solo en su fase de Core (Encantamiento/Maleficio Estrategia, Traslado Movimiento, Proyectil/Vórtice Disparo, Asalto solo en combate), nunca en turno ajeno ni repetido.');
console.log('LÍMITE ABIERTO: (1) se comprueba la puerta de fase de castCheck (fase/turno/repetición), no el resultado de la tirada de lanzamiento ni los efectos (oráculos 44/90); (2) el combate no es una fase detenible: se resuelve al cerrar Disparo (Core: «once all combats have been resolved the turn ends»); (3) escenarios con duración distinta se verifican solo por el rango 5–7.');
console.log(`Oráculo 102 (estructura del turno y fases de magia): ${n} comprobaciones · ${fallos} fallos`); process.exitCode = fallos ? 1 : 0;
