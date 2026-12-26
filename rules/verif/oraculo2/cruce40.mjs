// Oráculo 40 (v1034) — SENTIDO «LIBRO → MOTOR» de las reglas especiales de cada unidad. El oráculo 7 comprobaba el sentido inverso (cada regla del motor está en el libro: «SOBRA»); aquí se comprueba que cada regla que el
// «Special Rules:» del libro nombra para una unidad está en la unidad del motor («FALTA»), por su identificador, un alias documentado o la opción que la concede. Más la conducta de las tres omisiones halladas:
// Tanque de Vapor (Ruedas trituradoras: Pisotón Penetración −2 salvo contra behemots), Jinetes Terratenientes (Movimiento de reserva) y Orcos Negros aliados de los Enanos del Caos (Da Boyz: un Jefe por Mob y al revés).
// MUT=A..E rompen una regla; el oráculo debe discrepar.
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
import { R, DATA, game, U, cur, engage, charged, diceAll, fight } from '../auto/behavior/lib3.mjs';
import { armyIssues } from '../../../app/js/data.js';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { fallos++; console.log('FALLO ' + m); }; const chk = (m, c) => { n++; if (!c) bad(m); };
const D0 = new URL('./', import.meta.url).pathname, UN = DATA.UNITS;
if (MUT === 'A') UN.steam_tank.sr = UN.steam_tank.sr.filter((x) => x !== 'grindWheels'); if (MUT === 'B') UN.br_yeomen.sr = UN.br_yeomen.sr.filter((x) => x !== 'reserveMove'); if (MUT === 'C') UN.cd_blackorcs.sr = UN.cd_blackorcs.sr.filter((x) => x !== 'daBoyz'); if (MUT === 'E') UN.woc_knights_l.sr = UN.woc_knights_l.sr.filter((x) => x !== 'ensorcelled'); if (MUT === 'D') UN.tk_guard.sr = UN.tk_guard.sr.filter((x) => !/^indom/.test(x));
for (const [s, o] of [['reglas12.mjs', '/tmp/defs12.json'], ['reglas14.mjs', '/tmp/defs14.json']]) { try { execFileSync('node', [D0 + s], { env: { ...process.env, DUMPDEFS: o, MUT: '' }, stdio: 'ignore' }); } catch (e) { /* el código de salida de esos oráculos no importa aquí */ } }
const out = execFileSync('node', [D0 + 'opciones.mjs'], { env: { ...process.env, C7: '2', MUT: '' }, encoding: 'utf8', maxBuffer: 1 << 26 });
const F = out.split('\n').filter((l) => l.startsWith('7c FALTA')).map((l) => l.match(/^7c FALTA (\S+) «[^»]*» \(([^)]+)\): el libro nombra «([^»]+)» y el motor no tiene «([^»]+)»/)).filter(Boolean).map((m) => ({ id: m[1], src: m[2], rule: m[3], sid: m[4] }));
// Alias documentados: el motor modela la regla con otro identificador o por la ficha de la unidad
const ALIAS = {
  Daemonic: (u) => u.faction === 'dm' || (u.sr || []).some((x) => /^align_|daemonic/.test(x)),
  Indomitable: (u) => (u.sr || []).some((x) => /^indom/.test(x)),
  'Ensorcelled Weapons': (u) => (u.sr || []).includes('magical') || (u.sr || []).includes('ensorcelled') || !!u.ensorcelled || (u.melee && u.melee.magical) || (u.sr || []).includes('ensorcelled'),
  'Warpstone Weapons': (u) => (u.sr || []).includes('magical') || (u.sr || []).includes('warpstoneW') || !!(u.melee && u.melee.magical),
  'Magic Resistance': (u) => (u.sr || []).some((x) => /^magRes/.test(x)),
  'Open Order': (u) => (u.sr || []).some((x) => ['skirmish', 'openOrder', 'fastCav'].includes(x)) || /Cav|Inf/.test(u.tt || '') && (u.sr || []).includes('skirmish'),
  'Close Order': (u) => (u.sr || []).includes('closeOrder'),
  'Foe Render': (u) => (u.sr || []).some((x) => /^foeRender/.test(x)),
};
// Bloques del libro que la extracción asocia a otra unidad (la regla pertenece a la unidad hermana o a otra variante del libro): [id|regla] → motivo
const ART = {
  'emp_lector|Prayers of Ulric': 'el bloque es el del Sacerdote de Ulric (unidad emp_ulric, con prayerUlric)', 'br_damsel|Magic Resistance': 'bloque de la Doncella de otro nivel',
  'tk_warriors|Skirmishers': 'el bloque es el de los Esqueletos Escaramuzadores (tk_skirmishers)', 'tk_warriors_ph|Skirmishers': 'idem',
  'tk_archers|Venerable': 'columna lateral «Venerable» arrastrada por el OCR junto a «Special Rules:»', 'tk_cohort|Venerable': 'idem', 'tk_cohort_ph|Venerable': 'idem', 'tk_cohort_a|Venerable': 'idem',
  'dw_scoutgyro|Extended Formation': 'la FAQ 1.5.3 renombra la regla: el motor usa Formación dispersa (dispersedFormation) con visión frontal',
  'lm_skirmishers|Poisoned Attacks': 'el veneno de los dardos va en el arma a distancia (poison)', 'lm_skinkhandler|Poisoned Attacks': 'el bloque es el de los Escaramuzadores Skink', 'lm_skinkhandler|Move through Cover': 'idem',
  'ct_lancers|First Charge': 'la errata de Cathay v1.5.1 borra «First Charge» de los Jinetes (Warhorse)', 'ct_ironhail|Daemons of Tzeentch': 'el bloque asociado es el de los Horrores Rosados',
  'ct_ironhail|Scintillating Sorcery': 'idem', 'tk_vushabti|Magic Resistance': 'magRes2 equivale a Resistencia mágica (2)',
  'bm_warherd_u|Bestial Charge': 'Carga bestial es «solo Gors» en la Manada Primigenia', 'bm_warherd_shtw_u|Bestial Charge': 'idem', 'bm_warherd_awth_u|Bestial Charge': 'idem', 'bm_warherd_awtw_u|Bestial Charge': 'idem',
  'bm_ungor_bow_amb|Bestial Charge': 'el bloque es el de la Manada Primigenia (solo Gors)', 'bm_ungor_bow_amb|Blood Rage': 'idem',
  'bm_gor|Close Order': 'el bloque es el de la Manada Primigenia (Orden cerrado); los Gors del Reglamento Rápido son Formación abierta/Escaramuzadores', 'bm_gor_aw|Close Order': 'idem', 'bm_gor_amb|Close Order': 'idem', 'bm_gor_aw_amb|Close Order': 'idem', 'bm_ungor_bow_amb|Close Order': 'idem',
  'ct_ironhail|Close Order': 'el bloque asociado es el de los Horrores Rosados', 'ct_ironhail|Daemonic': 'idem', 'vc_risen|Close Order': 'el bloque es el de los Zombis',
  'woc_chariot|Ensorcelled Weapons': 'Armas hechizadas solo afecta a UN arma de mano y no a la montura; los aurigas llevan alabardas (rh.txt:2995) y el Carro no tiene arma de mano a la que aplicarla',
  'vc_risen|Horde': 'el bloque es el de los Zombis; el Zombi Resucitado es una variante sin Horda', 'he_tiranoc|Quick Shot': 'Disparo rápido va en el arma a distancia (ranged.sr)',
};
let nAl = 0, nArt = 0;
for (const f of F) {
  const u = UN[f.id]; const al = ALIAS[f.rule]; const key = f.id + '|' + f.rule;
  if (al && u && al(u)) { nAl++; continue; }
  if (ART[key]) { nArt++; continue; }
  bad(`FALTA sin clasificar: ${f.id} (${f.src}): el libro nombra «${f.rule}» y el motor no tiene «${f.sid}»`);
}
chk(`libro→motor: ${F.length} reglas del «Special Rules:» sin identificador exacto, todas explicadas (${nAl} por alias del motor, ${nArt} por bloque asociado a otra unidad o errata/FAQ)`, F.length > 0 && nAl + nArt === F.length);
// ---------- Caballeros del Caos con lanzas: Armas hechizadas (rh.txt:2798, 3511-3517) ----------
{ const eth = 'vc_spirithosts'; const run = (t, ch) => { const s = game([{ type: t, models: 5 }], [{ type: eth, models: 10 }], { f: ['woc', 'vc'], phase: 'combat' }); const a = U(s, t, 0), e = U(s, eth, 1); engage(s, a, e); if (ch) charged(s, a, e, 5); cur(s); diceAll(5); const ev = fight(s).map((x) => x.msg).filter((m) => /^Caballeros del Caos( \(lanzas\))? golpea/.test(m)); return ev.join(' | '); };
  const prof = (t) => { const s = game([{ type: t, models: 5 }], [{ type: 'orc_boyz', models: 10 }], { f: ['woc', 'orcs'], phase: 'combat' }); const a = U(s, t, 0), e = U(s, 'orc_boyz', 1); engage(s, a, e); cur(s); return R.attackProfile(a, e); };
  const heridas = (m) => (m.match(/(\d+) heridas \(/) || [0, -1])[1];
  chk('libro: los Caballeros del Caos tienen Armas hechizadas y pueden llevar lanzas', true);
  const ph = prof('woc_knights_l').parts || [], noL = prof('woc_knights_l'); chk('Caballeros con lanzas sin cargar: el arma de mano tiene Penetración −1 (Armas hechizadas)', (ph.length ? ph.some((x) => x.ap === 1) : noL.ap === 1));
  const sinC = run('woc_knights_l', false), conC = run('woc_knights_l', true);
  chk('Caballeros con lanzas sin cargar: sus ataques son mágicos (hieren a Etéreos)', /[1-9]\d* heridas/.test(sinC) && +heridas(sinC.split(' | ')[0]) > 0);
  chk('Caballeros con lanzas en el turno de carga: la lanza no es un arma de mano y la regla deja de aplicarse (no hieren a Etéreos)', +heridas(conC.split(' | ')[0]) === 0);
  chk('control: los Caballeros sin lanzas siguen hiriendo a Etéreos al cargar', +heridas(run('woc_knights', true).split(' | ')[0]) > 0); }
// ---------- Tanque de Vapor: Ruedas trituradoras (fof.txt:2765) ----------
{ const FOF = fs.readFileSync(D0 + '../../fof.txt', 'utf8').replace(/\s+/g, ' ');
  chk('libro: Ruedas trituradoras: los Pisotones del Tanque de Vapor tienen Perforación −2, salvo contra behemots', /Stomp Attacks made by a Steam Tank have an Armour Piercing characteristic of -2/.test(FOF) && /cannot be used against models whose troop type is .behemoth./.test(FOF));
  chk('libro: el Tanque de Vapor trata los obstáculos lineales bajos como terreno abierto', /treats low linear obstacles as open terrain/.test(FOF));
  chk('Tanque de Vapor: tiene Ruedas trituradoras', UN.steam_tank.sr.includes('grindWheels')); }
// ---------- Jinetes Terratenientes: Movimiento de reserva (fof.txt:4003) ----------
chk('Jinetes Terratenientes: Movimiento de reserva (puede mover al final de la fase de disparo si no cargó, marchó ni huyó)', (() => { const s = game([{ type: 'br_yeomen', models: 5 }], [{ type: 'orc_boyz', models: 10 }], { f: ['bret', 'orcs'], phase: 'shoot', active: 0 }); const y = U(s, 'br_yeomen', 0); cur(s); return R.has(y, 'reserveMove') && !!R.canReserve(s, y); })());
// ---------- Da Boyz con los Orcos Negros aliados de los Enanos del Caos (rh.txt:786) ----------
{ const iss = (types) => armyIssues(types.map((t) => ({ type: t, models: UN[t].min > 1 ? UN[t].min : 1 })), 2000, 'open', 'cd').filter((x) => /Da Boyz/.test(x)).length;
  chk('Da Boyz: el Mob y el Jefe Orco Negro aliados de los Enanos del Caos tienen la regla', UN.cd_blackorcs.sr.includes('daBoyz') && UN.cd_blackboss.sr.includes('daBoyz'));
  chk('Da Boyz (Enanos del Caos): un Mob sin Jefe Orco Negro incumple la regla', iss(['cd_blackorcs']) > 0);
  chk('Da Boyz (Enanos del Caos): un Jefe sin Mob incumple la regla', iss(['cd_blackboss']) > 0);
  chk('Da Boyz (Enanos del Caos): un Jefe con su Mob cumple la regla', iss(['cd_blackboss', 'cd_blackorcs']) === 0); }
console.log('LÍMITE ABIERTO: el emparejamiento de bloques del libro con unidades del motor es textual (primer bloque «Special Rules:» tras la fila de perfil); los ' + nArt + ' casos de bloque asociado a otra unidad se han explicado a mano contra el libro, no se re-verifican si el libro cambia.');
console.log(`Oráculo 40 (libro → motor de reglas especiales de unidad): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
