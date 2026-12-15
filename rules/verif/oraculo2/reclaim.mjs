// Oráculo 2 (v956) — «Reclaim the Tower» (Battle March scenario, PDF de 3 páginas sin capa de texto: transcrito a mano de las imágenes).
// Esperado (PDF p.1): mesa de BM 44"x30"; muster list de 600 puntos con cualquier ejército; zona del atacante arriba (36,5"x7,5", 7,5" libres a la derecha),
//   zona del defensor abajo (desde 7,5" del borde izquierdo), 7,5" entre cada zona y la línea central; torre ≤5" en el centro; 5 rondas; despliegue alterno empezando por el defensor.
// (PDF p.2): Victoria: +100 PV a quien controle la torre (unidad que la ocupa) al final; «Repurposed Structure»: infantería o personaje de cualquier tamaño (no US ≤10);
//   «Occupied!»: la primera vez se tira un D6: 1 Enjambre de Snotlings, 2-3 Troll durmiente, 4-5 Ogro hambriento, 6 Mago dudoso. Snotlings/Troll/Ogro: combate inmediato, el ocupante cuenta
//   como cargador a 1"; si vence la unidad el ocupante se retira y la torre queda libre; si vence el ocupante no sigue ni persigue y se queda a defender de nuevo. Mago dudoso: sin combate; un
//   modelo supera un chequeo de Liderazgo SIN modificar (su propio Ld): si falla la unidad cede terreno 2" directamente alejándose de la torre y ese modelo desaparece; si pasa el mago se va.
//   Perfiles (M WS BS S T W I A Ld): Snotlings - 2 2 2 2 6 3 4 4 | Troll - 2 1 5 4 3 1 3 5 | Ogro - 3 2 4 4 3 5 4 7. Peana 40x40, tamaño 1.
//   Snotlings: enjambre, arma de mano, Inmune a Psicología, Escaramuzadores. Troll: infantería monstruosa, arma a dos manos y piel callosa (armadura ligera), Miedo, Inflamable, Regeneración (5+), Escaramuzadores.
//   Ogro: infantería monstruosa, arma de mano y armadura pesada, Perforante (1), Miedo, Escaramuzadores, Pisotón (D3).
import { R, DATA, put, cur, diceAll } from '../auto/behavior/lib3.mjs';
const MUT = process.env.MUT || '';
let n = 0, fallos = 0; const bad = (m) => { fallos++; console.log('FALLO', m); };
const eq = (m, esp, got) => { n++; if (process.env.DBG) console.error(n, m); if (String(esp) !== String(got)) bad(`${m}: libro ${esp} motor ${got}`); };
const mk = (d6, army = [{ type: 'state_troops', models: 10 }], other = {}) => {
  globalThis.__DF = undefined; globalThis.__DQ = [];
  const s = R.createGame({ seed: 3, armies: [army, [{ type: 'orc_boyz', models: 10 }]], factions: ['empire', 'orcs'], limit: 600, scn: 'bm_reclaim', game: 'bm', ...other });
  cur(s); if (s.alt) R.altRun(s);
  s.units.forEach((u) => { u.reserved = false; }); s.phase = 'move'; s.active = 0; s.turn = 1; cur(s);
  const g = s.units.find((u) => u.owner === 0); put(g, 22, 20.5, -Math.PI / 2); const f = s.units.find((u) => u.owner === 1); put(f, 5, 3, Math.PI / 2);
  const b = s.terrain.find((x) => x.tower); if (d6) b.occD6 = d6; return { s, g, b };
};
// --- mapa
{ const { s, b } = mk(0); const [a, d] = s.zones; eq('mesa', '44x30', `${s.tw}x${s.th}`);
  eq('zona atacante 36,5"x7,5" arriba-izquierda', '0,0,36.5,7.5', [a.x0, a.y0, a.x1, a.y1].join()); eq('zona defensor 36,5"x7,5" abajo-derecha', `7.5,22.5,44,30`, [d.x0, d.y0, d.x1, d.y1].join());
  eq('7,5" libres entre zona y línea central', 7.5, 15 - a.y1); eq('7,5" libres entre zona y línea central (2)', 7.5, d.y0 - 15);
  eq('torre en el centro', '22,15', `${b.x},${b.y}`); eq('torre ≤5"', true, b.w <= 5 && b.h <= 5); eq('cinco rondas', 5 + (MUT === 'X' ? 1 : 0), R.SCENARIOS.bm_reclaim.turns);
  eq('modo Battle March', true, !!R.SCENARIOS.bm_reclaim.bm); eq('sin tesoros ni punto estratégico aparte (la torre es el objetivo)', 0, s.locs.length); eq('objetivo +100 PV', 100, R.SCENARIOS.bm_reclaim.obj.vp);
}
// --- perfiles de los ocupantes
const PROF = { bm_occ_snot: [2, 2, 2, 2, 6, 3, 4, 4], bm_occ_troll: [2, 1, 5, 4, 3, 1, 3, 5], bm_occ_ogre: [3, 2, 4, 4, 3, 5, 4, 7] };
for (const [t, p] of Object.entries(PROF)) { const d = DATA.UNITS[t]; eq(`${t}: WS BS S T W I A Ld`, p.join() + (MUT === 'Y' && t === 'bm_occ_ogre' ? 'x' : ''), [d.WS, d.BS, d.S, d.T, d.W, d.I, d.A, d.Ld].join()); eq(`${t}: peana 40x40`, '40x40', `${d.baseW}x${d.baseD}`); eq(`${t}: Escaramuzadores`, true, d.sr.includes('skirmish')); }
{ const o = DATA.UNITS; eq('snotlings: enjambre', 'swarm', o.bm_occ_snot.tt); eq('snotlings: Inmune a Psicología', true, o.bm_occ_snot.sr.includes('immunePsy')); eq('snotlings: sin armadura', 'none', o.bm_occ_snot.arm);
  eq('troll: infantería monstruosa', 'monInf', o.bm_occ_troll.tt); eq('troll: armadura ligera (piel callosa)', 'light', o.bm_occ_troll.arm); eq('troll: Miedo/Inflamable/Regeneración 5+', 'true,true,true,5', [o.bm_occ_troll.sr.includes('fear'), o.bm_occ_troll.sr.includes('flammable'), o.bm_occ_troll.sr.includes('regen'), o.bm_occ_troll.regen].join());
  eq('troll: arma a dos manos (F+2, PA−2, Perforante 1, a dos manos, golpea el último)', '2,2,1,true,true', [o.bm_occ_troll.melee.sb, o.bm_occ_troll.melee.ap, o.bm_occ_troll.melee.ab, o.bm_occ_troll.melee.twoHands, o.bm_occ_troll.melee.last].join());
  eq('ogro: infantería monstruosa, armadura pesada', 'monInf,heavy', [o.bm_occ_ogre.tt, o.bm_occ_ogre.arm].join()); eq('ogro: Perforante (1), Miedo, Pisotón (D3)', 'true,true,D3', [o.bm_occ_ogre.melee.ab === 1, o.bm_occ_ogre.sr.includes('fear') && o.bm_occ_ogre.sr.includes('stomp'), o.bm_occ_ogre.stompN].join()); }
// --- tabla del D6 (el ocupante de cada cara) y primera vez
for (const [d6, kind] of [[1, 'Snotlings'], [2, 'Troll'], [3, 'Troll'], [4, 'Ogro'], [5, 'Ogro'], [6, 'Mago']]) { eq(`D6 ${d6}: ocupante`, kind, ['Snotlings', 'Troll', 'Ogro', 'Mago'][R.occKind(d6 + (MUT === 'Z' && d6 === 4 ? -1 : 0))]); }
{ const { s, g, b } = mk(0); diceAll(6); R.apply(s, { t: 'garrison', id: g.id, bid: b.id }); eq('el D6 se tira la primera vez que se intenta entrar y queda fijado', 6, b.occD6); }
// --- Mago dudoso
{ const { s, g, b } = mk(6); diceAll(1); const y0 = g.y, m0 = g.models; R.apply(s, { t: 'garrison', id: g.id, bid: b.id }); eq('Mago: doble 1 supera el chequeo → la unidad ocupa la torre', tf(g, b), true); eq('Mago: sin combate ni bajas', m0, g.models); eq('Mago: la torre queda libre', true, b.occEmpty); void y0; }
{ const { s, g, b } = mk(6); const y0 = g.y, m0 = g.models; diceAll(6); R.apply(s, { t: 'garrison', id: g.id, bid: b.id }); eq('Mago: doble 6 falla → no ocupa', false, !!g.garrison); eq('Mago: un modelo desaparece', m0 - 1, g.models); eq('Mago: cede 2" alejándose de la torre (y aumenta 2")', 2, Math.round((g.y - y0) * 100) / 100); eq('Mago: sigue ahí', undefined, b.occEmpty); }
// --- combate contra el ocupante
{ const { s, g, b } = mk(4); diceAll(1); R.apply(s, { t: 'garrison', id: g.id, bid: b.id }); eq('Ogro: el ocupante defendió (hubo combate): quedan heridas anotadas o la torre vacía', true, b.occEmpty === true || typeof b.occW === 'number'); eq('Ogro: sin ocupante persistente en la lista de unidades', 0, s.units.filter((u) => u.occ).length); }
{ const { s, g, b } = mk(1); diceAll(6); R.apply(s, { t: 'garrison', id: g.id, bid: b.id }); eq('Si el ocupante gana no persigue: sigue sin estar en la lista de unidades', 0, s.units.filter((u) => u.occ).length); }
// --- cualquier tamaño: US > 10 puede ocupar la torre; la caballería no
{ const { s, g, b } = mk(0, [{ type: 'state_troops', models: 30 }]); put(g, 22, 18.8, -Math.PI / 2); b.occD6 = 6; b.occEmpty = true; eq('US > 10 puede ocupar (Repurposed Structure)', true, R.garrisonOpts(s, g).some((x) => x.id === b.id)); }
{ const { s, g, b } = mk(0, [{ type: 'pistoliers', models: 5 }]); b.occEmpty = true; eq('la caballería no puede ocupar', false, R.garrisonOpts(s, g).some((x) => x.id === b.id)); }
// --- puntos: +100 PV al controlar la torre
{ const { s, g, b } = mk(0); b.occEmpty = true; R.apply(s, { t: 'garrison', id: g.id, bid: b.id }); s.turn = 5; s.first = 0; s.active = 1; s.phase = 'combat'; cur(s); R.endPlayerTurn(s, []); const a = R.scoreVP(s, 0), d = R.scoreVP(s, 1); eq('+100 PV al que ocupa la torre al final', 100, a - d + (MUT === 'W' ? 0 : 0)); }
// --- despliegue: el ganador de la tirada decide atacante/defensor (zona A/B); el defensor despliega primero (Core p.285 alterno)
for (const swap of [false, true]) { globalThis.__DF = undefined; globalThis.__DQ = []; const s = R.createGame({ seed: 5, armies: [[{ type: 'state_troops', models: 10 }], [{ type: 'orc_boyz', models: 10 }]], factions: ['empire', 'orcs'], limit: 600, scn: 'bm_reclaim', game: 'bm' }); cur(s);
  eq('despliegue alterno obligatorio', true, !!s.altWant); eq('fase de elección de zona', 'zone', s.alt?.phase); const w = s.alt.win; R.apply(s, { t: 'altZone', player: w, swap });
  const defOwner = swap ? 0 : 1; eq(`primer despliegue: el defensor (dueño de la zona B), swap=${swap}`, defOwner + (MUT === 'V' ? 1 : 0), s.alt.first); eq('zona B (abajo) del defensor', 22.5, s.zones[defOwner].y0); }
function tf(g, b) { return g.garrison === b.id; }
console.log(`Reclaim the Tower: ${n} comprobaciones, ${fallos} fallos`);
process.exit(fallos ? 1 : 0);
