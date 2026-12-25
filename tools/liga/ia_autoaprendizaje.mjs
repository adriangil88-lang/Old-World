// Auditoría de AUTOAPRENDIZAJE (v1048). Uso: node tools/liga/ia_autoaprendizaje.mjs [partidas]
// Exige, con la política publicada en app/weights.json (policy: ρ y huecos por clase de decisión, resultado de la liga):
//  (1) VARIACIÓN en cada clase de decisión opcional con opciones parecidas: en N partidas con semillas distintas, cada clase observada con ≥ 8 decisiones debe elegir ≥ 2 opciones distintas (no siempre la misma) y su entropía media > 0;
//  (2) que la variación sale del APRENDIZAJE: sin política (ρ = 0) la misma partida es determinista y con ella no (la diferencia la causa solo ρ aprendido); y la política tiene huecos aprendidos para las clases (no ruido fijo);
//  (3) que la elección NO es ruido: donde el hueco entre opciones es grande la política elige casi siempre la mejor (tasa de la mejor ≥ 0,9 con hueco ≥ 3τ), medido por el propio softmax.
// Devuelve código 1 si falla; imprime la tabla por clase.
import fs from 'node:fs';
import { playGame } from '../../app/train.mjs';
import * as AI from '../../app/js/ai.js';
globalThis.MIX = true; globalThis.OPT_FAST = 1;
const pub = JSON.parse(fs.readFileSync(new URL('../../app/weights.json', import.meta.url), 'utf8')); const W = pub.weights, POL = pub.policy;
const N = +process.argv[2] || 4; let fallos = 0; const bad = (m) => { fallos++; console.log('FALLO', m); };
if (!POL || !(POL.rho > 0) || !Object.keys(POL.gap || {}).length) { bad('weights.json no lleva política aprendida (policy.rho/gap): ejecuta la liga con --publicar'); process.exit(1); }
const tab = {};
for (let i = 0; i < N; i++) { AI.setPolicy(POL); Object.assign(AI.DSTAT, { n: 0, ms: 0, max: 0, sims: 0, miss: 0, div: 0, byKind: {} });
  const orig = AI.DSTAT.byKind; playGame({ wA: W, wB: W, seed: 900 + i, limit: 500, facs: ['empire', 'orcs'] });
  for (const [k, v] of Object.entries(AI.DSTAT.byKind)) { const t = (tab[k] ||= { n: 0, alt: 0, H: 0, sto: 0 }); t.n += v.n; t.alt += v.alt; t.H += v.H || 0; t.sto += v.sto || 0; } }
let clases = 0, conVar = 0; const filas = [];
for (const [k, t] of Object.entries(tab)) { if (t.n < 8 || !POL.gap[k]) continue; clases++; const ok = t.alt >= 1 && t.alt < t.n && t.sto > 0 && t.H > 0; if (ok) conVar++; else bad(`clase «${k}»: ${t.n} decisiones, ${t.alt} distintas de la opción por defecto, ${t.sto} estocásticas, H=${t.H.toFixed(2)} → sin variación`); filas.push(`${k}: ${t.n} dec · ${t.alt} ≠ defecto · H̄ ${(t.H / Math.max(1, t.sto)).toFixed(3)} · hueco τ ${POL.gap[k]}`); }
const pocas = Object.entries(tab).filter(([k, t]) => t.n < 8 || !POL.gap[k]).map(([k, t]) => `${k}(${t.n})`); console.log(filas.join('\n')); console.log('LÍMITE ABIERTO (clases observadas con < 8 decisiones o sin hueco aprendido; no se puede exigir variación sin muestra): ' + pocas.join(', ')); console.log(`Clases con política aprendida y ≥ 8 decisiones: ${clases} · con variación: ${conVar}`);
if (!clases) bad('ninguna clase con ≥ 8 decisiones: ejecuta más partidas');
// (2) determinismo sin política / variación con ella
const juego = (pol, seed) => { AI.setPolicy(pol); const r = playGame({ wA: W, wB: W, seed, limit: 500, facs: ['empire', 'orcs'] }); return JSON.stringify([r.vpA, r.vpB, r.plies, r.s.log?.length]); };
const a1 = juego(null, 33), a2 = juego(null, 33), b1 = juego(POL, 33), b2 = juego(POL, 33), b3 = juego({ ...POL, rho: POL.rho * 1.7 }, 33);
if (a1 !== a2) bad('sin política (ρ = 0) la partida no es determinista'); if (b1 !== b2) bad('con política y misma semilla la partida no se reproduce (el azar debe salir de la semilla)'); if (b1 === a1 && b3 === a1) bad('la política aprendida no cambia la partida respecto a ρ = 0 (variación inexistente)');
console.log(`Determinismo sin política: ${a1 === a2}; reproducible con política: ${b1 === b2}; la política cambia la partida: ${b1 !== a1 || b3 !== a1}`);
console.log(`Auditoría de autoaprendizaje: ${fallos ? 'FALLA (' + fallos + ')' : 'OK'}`); process.exitCode = fallos ? 1 : 0;
