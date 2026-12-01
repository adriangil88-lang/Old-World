// v910 Fase H5, bloque 5: Torneos por equipos (Matched Play Guide, «Team Events»; matched.txt:1726-2040 y 376-412).
import fs from 'node:fs';
import { row, emit, ROOT, srcLine, engLine } from './l_lib.mjs';
const T = await import(ROOT + 'app/js/team.js');
const M = 'matched.txt';
const W = JSON.parse(fs.readFileSync(ROOT + 'app/weights.json', 'utf8')).weights;
const mem = (fac, list = 'grand', army) => ({ fac, list, army });
export function run() {
  row('Torneo por equipos', 'Equipos de cuatro; cada lista de composición solo una vez por equipo', srcLine(M, /can only be used once in each team/), engLine('team.js', /export function teamIssues/), () => {
    const ok = T.teamIssues([mem('empire'), mem('orcs'), mem('bret'), mem('wood')]), dup = T.teamIssues([mem('empire'), mem('empire'), mem('bret'), mem('wood')]), alt = T.teamIssues([mem('orcs', 'grand'), mem('orcs', 'nomad'), mem('bret'), mem('wood')]);
    return { ok: ok.length === 0 && dup.some((x) => /solo una vez por equipo/.test(x)) && alt.length === 0, note: dup.join(';') };
  }, { desc: 'teamIssues con equipo válido, lista repetida y dos listas distintas de un mismo ejército', fix: true, mut: 'L26' });
  row('Torneo por equipos', 'Cada personaje con nombre solo una vez por equipo', srcLine(M, /each named character may/), engLine('team.js', /named\.has\(key\)/), () => {
    const N = (t) => [{ type: t, models: 1 }], bad = T.teamIssues([mem('empire', 'grand', N('tk_settra')), mem('orcs', 'grand', N('tk_settra')), mem('bret'), mem('wood')]);
    return { ok: bad.some((x) => /personaje con nombre/.test(x)), note: bad.join(';') };
  }, { desc: 'el mismo personaje único en dos miembros: aviso', fix: true, mut: 'L27' });
  row('Torneo por equipos', 'El tamaño de equipo asumido es 4 y se avisa si no lo es', srcLine(M, /consist of four players/), engLine('team.js', /export const TEAM_SIZE/), () => T.TEAM_SIZE === 4 && T.teamIssues([mem('empire'), mem('orcs'), mem('bret')]).some((x) => /equipos de 4/.test(x)), { desc: 'TEAM_SIZE y aviso con 3 jugadores', fix: true });
  row('Torneo por equipos', 'Emparejamiento: Vanguardia elige Línea de batalla rival; Retaguardia contra la Línea de batalla sin emparejar (4 partidas, todos emparejados una vez)', srcLine(M, /Team Pairing System/), engLine('team.js', /export function teamPairing/), () => {
    const p = T.teamPairing({ vA: 0, vB: 1, bA: [1, 2], bB: [0, 2], pickA: 2, pickB: 2 }); const as = p.map((m) => m.a).sort().join(), bs = p.map((m) => m.b).sort().join();
    return { ok: p.length === 4 && as === '0,1,2,3' && bs === '0,1,2,3' && p[0].a === 0 && p[0].b === 2 && p[1].a === 2 && p[1].b === 1 && p[2].a === 3 && p[2].b === 0 && p[3].a === 1 && p[3].b === 3, note: JSON.stringify(p.map((m) => [m.a, m.b])) };
  }, { desc: 'emparejamiento del ejemplo: pasos 3 y 4 del libro', fix: true, mut: 'L28' });
  row('Torneo por equipos', 'Una Vanguardia solo puede elegir a una Línea de batalla rival (si no, error)', srcLine(M, /Vanguard player chooses/), engLine('team.js', /La Vanguardia debe elegir/), () => { try { T.teamPairing({ vA: 0, vB: 1, bA: [1, 2], bB: [0, 2], pickA: 3, pickB: 2 }); return false; } catch (e) { return /Línea de batalla/.test(e.message); } }, { desc: 'teamPairing con pickA de la Retaguardia: lanza error', fix: true, mut: 'L28' });
  row('Torneo por equipos', 'Puntos de Torneo por partida (CV 6-0, RV 5-1, MV 4-2, empate 3-3) a partir de la diferencia de PV', srcLine(M, /Tournament Points Table/), engLine('team.js', /export function gameTP/), () => {
    const a = T.gameTP(1624, 100, 2000), b = T.gameTP(676, 200, 2000), c = T.gameTP(300, 300, 2000); const d = T.gameTP(100, 1624, 2000); return d.tpA === 0 && d.tpB === 6 && a.tpA === 6 && a.tpB === 0 && b.tpA === 4 && b.tpB === 2 && c.tpA === 3 && c.tpB === 3;
  }, { desc: 'diferencias 1524 (CV 6/0), 476 (MV 4/2), 0 (empate 3/3): son los ejemplos del libro', fix: true, mut: 'L29' });
  row('Torneo por equipos', 'Clasificación del equipo: TP, y desempates acumulativos: diferencia de PV, PV a favor, Generales muertos', srcLine(M, /Tiebreaker/), engLine('team.js', /export const teamRank/), () => {
    const A = T.teamScore([{ tp: 6, vp: 700, vpOpp: 100, gen: 1 }, { tp: 3, vp: 300, vpOpp: 300, gen: 0 }]), B = T.teamScore([{ tp: 6, vp: 1500, vpOpp: 1100, gen: 2 }, { tp: 3, vp: 300, vpOpp: 300, gen: 0 }]), C = T.teamScore([{ tp: 9, vp: 0, vpOpp: 900, gen: 0 }]);
    const o = [B, C, A].sort(T.teamRank); return { ok: A.tp === 9 && A.vpDiff === 600 && B.vpDiff === 400 && o[0] === A && o[1] === B && o[2] === C, note: o.map((x) => x.tp + '/' + x.vpDiff).join(' ') };
  }, { desc: 'tres equipos con 9 TP: ordenan por diferencia de PV', fix: true, mut: 'L30' });
  row('Torneo por equipos', 'La IA elige Vanguardia, Líneas de batalla y rival con su valoración aprendida (pesos de weights.json): decisiones válidas y deterministas', 'matched.txt (decisión de equipo) + memoria del proyecto (decisiones de la IA = aprendizaje)', engLine('team.js', /export function matchValue/), () => {
    const A = ['empire', 'orcs', 'bret', 'wood'].map((f) => mem(f)), B = ['wood', 'bret', 'orcs', 'empire'].map((f) => mem(f)), v = T.aiVanguard(A, B, 500, W), bl = T.aiBattleline(A, B, 500, W, v), o = T.aiPickOpponent(A[v], [0, 1], B, 500, W);
    const mv = [0, 1, 2, 3].map((i) => B.reduce((t, _, j) => t + T.matchValue(A[i], B[j], 500, W), 0) / 4), best = mv.indexOf(Math.max(...mv)), v2 = T.aiVanguard(A, B, 500, W); return { ok: v === best && v >= 0 && v < 4 && bl.length === 2 && !bl.includes(v) && [0, 1].includes(o) && v === v2, note: `vanguardia ${v}, línea ${bl}, elige ${o}` };
  }, { desc: 'aiVanguard/aiBattleline/aiPickOpponent con app/weights.json', fix: true, mut: 'L31' });
  row('Torneo por equipos', 'Los compañeros de equipo (que no maneja el jugador) juegan su partida con el decisor aprendido y producen PV y TP', 'matched.txt (cada jugador juega su partida)', engLine('team.js', /export function simulateGame/), () => {
    const r = T.simulateGame(mem('empire'), mem('orcs'), 500, 'glory', W, 5); return { ok: Number.isFinite(r.vpA) && Number.isFinite(r.vpB) && r.vpA + r.vpB > 0, note: `${r.vpA}-${r.vpB}` };
  }, { desc: 'simulateGame IA contra IA a 500 pts', fix: true });
  row('Torneo por equipos', 'Menú y popups: el jugador decide Vanguardia, Retaguardia y rival en popups; el emparejamiento automático (paso 4) se anuncia con popup y OK antes', srcLine(M, /Both teams choose/), engLine('main.js', /async function teamStart/), () => {
    const t = fs.readFileSync(ROOT + 'app/js/main.js', 'utf8'); const i = t.indexOf('async function teamStart'), blk = t.slice(i, i + 4200);
    return /gloryChoose\('Paso 1/.test(blk) && /gloryChoose\('Paso 2/.test(blk) && /gloryChoose\(`Paso 3/.test(blk) && /teamOk\('Paso 4/.test(blk) && /id="cTeam"/.test(t);
  }, { desc: 'el código de main.js usa un popup por decisión humana y un popup+OK para el paso automático', fix: true, mut: 'L32' });
}
