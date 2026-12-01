// v910 Fase H5 — Torneos por equipos (Matched Play Guide, «Team Events»; rules/matched.txt:1726-1990 y 376-412).
// Reglas literales aplicadas: equipos de 4; cada lista de composición (Ejército Grande / Ejército de Infamia) solo una vez por equipo;
// cada personaje con nombre solo una vez por equipo; mismo escenario para todos los miembros en cada ronda; sistema de emparejamiento
// Vanguardia / Línea de batalla / Retaguardia; Puntos de Torneo (TP) por partida; desempates acumulativos (diferencia de PV, PV a favor, Generales muertos).
import { UNITS, PRESETS, LISTS } from './data.js';
import { createGame, apply, scoreVP, SCN_IDS, tpPair, resultLabel } from './rules.js';
import { features, playAITurn, mkRng, LEVELS } from './ai.js';
export const TEAM_SIZE = 4;
// miembro: { fac, list, army }. Devuelve avisos legibles (vacío = equipo válido)
export function teamIssues(team) {
  const out = [], seen = new Map(), named = new Map();
  team.forEach((m, i) => {
    const k = m.fac + '|' + (m.list || 'grand'); if (seen.has(k)) out.push(`Jugador ${i + 1}: la lista «${(LISTS[m.fac] || {})[m.list || 'grand'] || k}» ya la usa el jugador ${seen.get(k) + 1} (cada lista de composición solo una vez por equipo)`); else seen.set(k, i);
    for (const e of m.army || []) { const d = UNITS[e.type]; if (!d || !d.unique) continue; const key = d.name; if (named.has(key) && named.get(key) !== i) out.push(`Jugador ${i + 1}: ${d.name} ya está en el jugador ${named.get(key) + 1} (cada personaje con nombre solo una vez por equipo)`); else named.set(key, i); }
  });
  if (team.length !== TEAM_SIZE) out.push(`El formato asume equipos de ${TEAM_SIZE} jugadores`);
  return out;
}
// valoración aprendida (pesos de la IA) de un enfrentamiento a, b: producto de las características del estado inicial por los pesos
export function matchValue(a, b, limit, weights) {
  const fa = a.fac, fb = b.fac, A = a.army || PRESETS[fa][limit], B = b.army || PRESETS[fb][limit];
  const s = createGame({ seed: 7, armies: [A, B], factions: [fa, fb], limit, scn: 'glory', comp: 'open', sec: 'none' });
  const f = features(s, 0); return f.reduce((t, x, i) => t + x * (weights[i] ?? 0), 0);
}
const argmax = (xs, fn) => xs.reduce((b, x) => (fn(x) > fn(b) ? x : b), xs[0]);
// Decisiones de la IA con su valoración aprendida: pasos 1-3 del sistema de emparejamiento
export function aiVanguard(mine, theirs, limit, w) { return argmax(mine.map((_, i) => i), (i) => theirs.reduce((t, _, j) => t + matchValue(mine[i], theirs[j], limit, w), 0) / theirs.length); }
export function aiBattleline(mine, theirs, limit, w, van) { const rest = mine.map((_, i) => i).filter((i) => i !== van); const sc = (i) => theirs.reduce((t, _, j) => t + matchValue(mine[i], theirs[j], limit, w), 0); return rest.sort((a, b) => sc(b) - sc(a)).slice(0, 2); }
export function aiPickOpponent(me, opts, theirs, limit, w) { return argmax(opts, (j) => matchValue(me, theirs[j], limit, w)); }
// Sistema de emparejamiento (matched.txt:1996-2040): vA/vB vanguardias, bA/bB líneas de batalla (2 cada una), rA/rB retaguardia
// pickA/pickB: índice (en el equipo rival) de la línea de batalla que elige cada vanguardia. Devuelve [{a,b,tipo}] con 4 partidas.
export function teamPairing({ vA, vB, bA, bB, pickA, pickB }) {
  const rA = [0, 1, 2, 3].find((i) => i !== vA && !bA.includes(i)), rB = [0, 1, 2, 3].find((i) => i !== vB && !bB.includes(i));
  if (!bB.includes(pickA) || !bA.includes(pickB)) throw new Error('La Vanguardia debe elegir a una Línea de batalla rival');
  const out = [{ a: vA, b: pickA, tipo: 'Vanguardia de A contra Línea de batalla de B' }, { a: pickB, b: vB, tipo: 'Vanguardia de B contra Línea de batalla de A' }];
  const leftB = bB.find((i) => i !== pickA), leftA = bA.find((i) => i !== pickB); // Paso 4: la Retaguardia contra la Línea de batalla sin emparejar
  out.push({ a: rA, b: leftB, tipo: 'Retaguardia de A contra la Línea de batalla restante de B' }, { a: leftA, b: rB, tipo: 'Línea de batalla restante de A contra Retaguardia de B' });
  return out;
}
// resultado de una partida: TP de cada lado a partir de la diferencia de PV (tabla de Puntos de Torneo)
export function gameTP(vpA, vpB, limit, comp = 'melee') { const d = Math.abs(vpA - vpB), cat = resultLabel(d, limit, comp, Math.max(vpA, vpB), Math.min(vpA, vpB)); const [w, l] = tpPair(cat) || [3, 3]; return { cat, tpA: vpA >= vpB ? w : l, tpB: vpA >= vpB ? l : w }; }
// clasificación del equipo: TP totales y desempates acumulativos
export function teamScore(games) {
  const t = { tp: 0, vpFor: 0, vpAgainst: 0, gens: 0 };
  for (const g of games) { t.tp += g.tp; t.vpFor += g.vp; t.vpAgainst += g.vpOpp; t.gens += g.gen || 0; }
  return { ...t, vpDiff: t.vpFor - t.vpAgainst };
}
export const teamRank = (a, b) => b.tp - a.tp || b.vpDiff - a.vpDiff || b.vpFor - a.vpFor || b.gens - a.gens;
// partida entre dos miembros que juega la IA contra la IA (los compañeros de equipo que no maneja el jugador), con el decisor aprendido
// Generales muertos: el General del jugador p (o personaje unido que lo sea) sin modelos
export const gensSlain = (s, p) => s.units.filter((o) => o.owner === p && [o, ...(o.joined || [])].some((c) => UNITS[c.type]?.general && c.models <= 0)).length;
export function simulateGame(a, b, limit, scn, weights, seed = 1) {
  const A = a.army || PRESETS[a.fac][limit], B = b.army || PRESETS[b.fac][limit];
  const s = createGame({ seed, armies: [A, B], factions: [a.fac, b.fac], limit, scn, comp: 'open', sec: 'none' });
  for (let g = 0; s.stirDep && s.stirDep.phase !== 'done' && g < 20; g++) apply(s, { t: 'stirAuto', player: s.stirDep.turn });
  apply(s, { t: 'ready', player: 0 }); apply(s, { t: 'ready', player: 1 });
  const cfg = [{ weights, level: LEVELS.medium, rng: mkRng(seed * 7 + 1) }, { weights, level: LEVELS.medium, rng: mkRng(seed * 13 + 5) }];
  for (let n = 0; s.phase !== 'over' && n < 40; n++) playAITurn(s, cfg[s.active]);
  if (s.phase !== 'over') apply(s, { t: 'endPhase' });
  return { vpA: scoreVP(s, 0), vpB: scoreVP(s, 1), gensA: gensSlain(s, 1), gensB: gensSlain(s, 0) };
}
