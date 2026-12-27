// Oráculo 99 — INVARIANTES de partida completa (IA vs IA), independiente de cualquier regla concreta: tras cada turno de IA se recalcula desde el estado
// (a) conservación (modelos ≤ iniciales, heridas ≥0, sin NaN), (b) geometría (unidades vivas dentro de la mesa; enemigos vivos sin solaparse salvo trabados), (c) trabazón simétrica,
// (d) personajes unidos a una sola unidad y vivos con la anfitriona, (e) PV acotados (≥0, ≤ puntos enemigos + bonos), (f) fin de partida dentro de MAX_TURNS, (g) determinismo por semilla.
import fs from 'fs';
import { PRESETS } from '../../../app/js/data.js';
import * as R from '../../../app/js/rules.js';
import * as AI from '../../../app/js/ai.js';
import { footOverlap, inTable, dims } from '../../../app/js/geom.js';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 25) console.log('FALLO', m); }; const chk = (c, m) => { n++; if (!c) bad(m); };
const ROOT = new URL('../../../', import.meta.url).pathname; const W = JSON.parse(fs.readFileSync(ROOT + 'rules/verif/auto/behavior/.eng/weights.json', 'utf8')).weights;
const crear = (fa, fb, seed, L = 1000) => { const s = R.createGame({ seed, armies: [PRESETS[fa][L] || PRESETS[fa][500], PRESETS[fb][L] || PRESETS[fb][500]], factions: [fa, fb], limit: L });
  for (let g = 0; s.stirDep && s.stirDep.phase !== 'done' && g < 20; g++) R.apply(s, { t: 'stirAuto', player: s.stirDep.turn }); R.apply(s, { t: 'ready', player: 0 }); R.apply(s, { t: 'ready', player: 1 }); return s; };
const cfgs = (seed) => [0, 1].map((i) => ({ weights: W, level: AI.LEVELS.medium, rng: AI.mkRng(seed * 7 + i) }));
let turnos = 0, trab = 0, unidos = 0, fijos = 0, retro = 0; const snap = new Map();
function revisar(s, tag) {
  turnos++; const todos = s.units.flatMap((u) => [u, ...(u.joined || [])]);
  for (const u of todos) { const id = `${tag} ${u.id}`;
    chk(Number.isFinite(u.models) && Number.isFinite(u.wounds), `${id}: NaN en modelos/heridas`); chk(u.models >= 0 && (MUT === 'A' ? false : u.models <= u.startModels), `${id}: modelos ${u.models} fuera de [0,${u.startModels}]`); chk(u.wounds >= 0, `${id}: heridas ${u.wounds} < 0`);
    chk(R.curPts(u) <= R.unitPts(u) + 1, `${id}: puntos actuales ${R.curPts(u)} > coste ${R.unitPts(u)}`); }
  const vivos = s.units.filter((u) => u.models > 0);
  // (h) las bajas salen de las filas traseras: si la unidad pierde filas sin que su centro se haya movido, el borde delantero ha retrocedido (error); si el centro avanzó dl/2 el frente quedó fijo (correcto)
  for (const u of vivos) { const d = dims(u).d, f = [u.x + Math.cos(u.face) * d / 2, u.y + Math.sin(u.face) * d / 2], p = snap.get(tag.split('t')[0] + u.id);
    if (p && p.models > u.models && p.d > d + 0.5 && Math.abs(p.face - u.face) < 1e-9 && !R.isEngaged(s, u)) { const c0 = Math.hypot(p.x - u.x, p.y - u.y) < 1e-6, fr = Math.hypot(p.f[0] - f[0], p.f[1] - f[1]) < 0.05; if (c0) retro++; if (fr) fijos++; chk(MUT === 'H' ? !fr : !c0, `${tag} ${u.id}: perdió filas (${p.d.toFixed(2)}→${d.toFixed(2)}) y el borde delantero retrocedió ${c0 ? 'con el centro quieto' : ''}`); }
    snap.set(tag.split('t')[0] + u.id, { models: u.models, d, x: u.x, y: u.y, face: u.face, f }); }
  for (const u of vivos) { chk(Number.isFinite(u.x) && Number.isFinite(u.y) && Number.isFinite(u.face), `${tag} ${u.id}: posición no finita`); if (!u.garrison && !u.escaped) chk(inTable(u, R.TABLE_W + 1.5, R.TABLE_H + 1.5), `${tag} ${u.id}: fuera de la mesa (${u.x.toFixed(1)},${u.y.toFixed(1)})`); }
  for (let i = 0; i < vivos.length; i++) for (let j = i + 1; j < vivos.length; j++) { const a = vivos[i], b = vivos[j]; if (a.owner === b.owner || a.garrison || b.garrison || a.ethereal || b.ethereal) continue;
    const ea = R.engagedWith(s, a).some((x) => x.id === b.id), eb = R.engagedWith(s, b).some((x) => x.id === a.id); chk(ea === eb, `${tag}: trabazón asimétrica ${a.id}↔${b.id}`); if (ea) trab++;
    chk(!footOverlap(a, b, MUT === 'B' ? -99 : -0.15) || ea || a.fleeing || b.fleeing || a.skirmish || b.skirmish, `${tag}: ${a.id} y ${b.id} (enemigas, sin trabar) se solapan`); }
  const hosts = new Map(); for (const h of s.units) for (const j of (h.joined || [])) { unidos++; if (MUT === 'D' && !hosts.has('__d')) { hosts.set(j.id, 'fantasma'); hosts.set('__d', 1); } chk(!hosts.has(j.id), `${tag}: ${j.id} unido a dos unidades (${hosts.get(j.id)} y ${h.id})`); hosts.set(j.id, h.id); chk(j.owner === h.owner, `${tag}: ${j.id} unido a unidad de otro jugador`); }
  for (const p of [0, 1]) { const vp = R.scoreVP(s, p), enemigo = s.units.filter((u) => u.owner !== p).reduce((t, u) => t + R.unitPts(u), 0); chk(Number.isFinite(vp) && vp >= 0, `${tag}: PV de ${p} = ${vp}`); chk(vp <= enemigo + 2500, `${tag}: PV de ${p} (${vp}) exceden puntos enemigos ${enemigo} + bonos`); }
}
function jugar(fa, fb, seed, comprobar = true) { const s = crear(fa, fb, seed), c = cfgs(seed); let k = 0; for (; s.phase !== 'over' && k < 40; k++) { AI.playAITurn(s, c[s.active]); if (comprobar) revisar(s, `${fa}-${fb}#${seed}t${k}`); }
  chk(MUT === 'F' ? false : (s.phase === 'over' || k < 40), `${fa}-${fb}#${seed}: la partida no termina en 40 turnos de IA`); if (s.phase !== 'over') R.apply(s, { t: 'endPhase' }); chk(s.turn <= R.MAX_TURNS + 1, `${fa}-${fb}#${seed}: turno ${s.turn} > MAX_TURNS ${R.MAX_TURNS}`); return s; }
const duelos = [['empire', 'orcs', 61], ['bret', 'orcs', 62], ['empire', 'bret', 63], ['dw', 'woc', 64], ['dw', 'empire', 65], ['orcs', 'dw', 66]].filter(([a, b]) => PRESETS[a] && PRESETS[b]);
const fin = []; for (const [a, b, sd] of duelos) { const s = jugar(a, b, sd); fin.push([R.scoreVP(s, 0), R.scoreVP(s, 1)]); }
// g determinismo: misma semilla, mismo resultado (la mutación G cambia la semilla de la repetición)
{ const [a, b, sd] = duelos[0]; const s2 = jugar(a, b, MUT === 'G' ? sd + 1 : sd, false); chk(R.scoreVP(s2, 0) === fin[0][0] && R.scoreVP(s2, 1) === fin[0][1], `g: la misma semilla (${sd}) da otro resultado (${fin[0]} frente a ${[R.scoreVP(s2, 0), R.scoreVP(s2, 1)]})`); }
chk(turnos > 20, `pocos turnos revisados (${turnos})`);
console.log(`   ${duelos.length} partidas · ${turnos} turnos revisados · ${trab} pares trabados · ${unidos} personajes unidos observados · ${fijos} pérdidas de fila con frente fijo, ${retro} con frente retrocedido · resultados ${JSON.stringify(fin)}`);
console.log('Cubierto: (a) conservación de modelos/heridas/puntos · (b) geometría (dentro de mesa, sin solape entre enemigas sin trabar) · (c) trabazón simétrica · (d) personajes unidos a una sola unidad del mismo jugador · (e) PV acotados · (f) fin de partida · (g) determinismo por semilla · (h) al perder filas por disparos/magia el borde delantero no retrocede.');
console.log('LÍMITE ABIERTO: (1) solo se revisan los estados al final de cada turno de IA, no entre acciones (las acciones sueltas las cubren los oráculos por regla); (2) 4 duelos de facciones a 1000 pts: otras combinaciones las cubre la liga de autojuego; (3) los invariantes no prueban que la jugada sea la correcta según el libro, solo que el estado sea posible.');
console.log(`Oráculo 99 (invariantes de partida): ${n} comprobaciones · ${fallos} fallos`); process.exitCode = fallos ? 1 : 0;
