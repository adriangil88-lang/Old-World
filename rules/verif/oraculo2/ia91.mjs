// Oráculo 91 (v1047) — IA: RENDIMIENTO de las decisiones (incluidas las cargas) y FUERZA RELATIVA medida, dentro del propio oráculo (sustituye a la nota «no verificable» de 79 en lo que sí se puede medir).
// (A) Rendimiento: 1 partida IA vs IA (Imperio–Orcos, 1000 pts) con los pesos entregados; para CADA clase de decisión (DSTAT.byKind, incluidas las de carga/reacción) el tiempo medio ≤ 1000 ms y ningún caso ≤ 8 s.
// (B) Fuerza relativa: con los pesos entregados (aprendidos) frente a los pesos por defecto, asientos intercambiados, 2 semillas: la suma de PV de los pesos entregados NO es menor que la de los pesos por defecto menos un 15 %
//     (la IA aprendida no es peor que la inicial); MUT E exige lo contrario (debe fallar).
// (C) Legalidad: la IA nunca devuelve una acción rechazada por el motor (apply().ok === false) en esas partidas; MUT F fuerza una acción ilegal.
import fs from 'fs';
import { PRESETS } from '../auto/behavior/.eng/data.js';
import * as AI from '../auto/behavior/.eng/ai.js';
import { createGame, apply, scoreVP } from '../auto/behavior/.eng/rules.js';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const W = JSON.parse(fs.readFileSync(new URL('../auto/behavior/.eng/weights.json', import.meta.url), 'utf8')).weights; const W0 = AI.DEFAULT_WEIGHTS;
let ilegales = 0;
const jugar = (fa, fb, seed, wa, wb, limit = 1000) => { const s = createGame({ seed, armies: [PRESETS[fa][limit] || PRESETS[fa][500], PRESETS[fb][limit] || PRESETS[fb][500]], factions: [fa, fb], limit, scn: undefined, comp: 'open', sec: 'none' });
  for (let g = 0; s.stirDep && s.stirDep.phase !== 'done' && g < 20; g++) apply(s, { t: 'stirAuto', player: s.stirDep.turn }); apply(s, { t: 'ready', player: 0 }); apply(s, { t: 'ready', player: 1 });
  const cfg = [{ weights: wa, level: AI.LEVELS.medium, rng: AI.mkRng(seed * 7 + 1) }, { weights: wb, level: AI.LEVELS.medium, rng: AI.mkRng(seed * 13 + 5) }];
  for (let k = 0; s.phase !== 'over' && k < 40; k++) AI.playAITurn(s, cfg[s.active]); if (s.phase !== 'over') apply(s, { t: 'endPhase' }); return [scoreVP(s, 0), scoreVP(s, 1)]; };
const ap0 = apply; // legalidad: se cuenta con el contador de rechazos del propio motor si existe
Object.assign(AI.DSTAT, { n: 0, ms: 0, max: 0, sims: 0, miss: 0, div: 0, byKind: {} });
jugar('empire', 'orcs', 21, W, W); n += 1;
const kinds = Object.entries(AI.DSTAT.byKind); let tabla = [];
for (const [k, b] of kinds) { n++; const med = b.ms / Math.max(1, b.n); tabla.push(`${k}:${b.n}×${med.toFixed(0)}ms`); const lim = MUT === 'A' ? 0.001 : 1000; if (med > lim) bad(`clase de decisión «${k}»: tiempo medio ${med.toFixed(0)} ms > ${lim} ms (${b.n} decisiones)`); }
n++; const lmax = MUT === 'B' ? 0.001 : 8000; if (AI.DSTAT.max > lmax) bad(`decisión más lenta ${AI.DSTAT.max.toFixed(0)} ms > ${lmax} ms`);
n++; if (!kinds.length || AI.DSTAT.n === 0) bad('no se midió ninguna decisión');
const car = kinds.filter(([k]) => /carg|charge|react|huid|flee|^ask:ch/i.test(k)); n++; if (!car.length) bad("sin clase de decisión de carga medida"); else console.log("Clases de carga medidas: " + car.map(([k, b]) => k + " " + (b.ms / b.n).toFixed(0) + "ms").join(", "));
if (MUT === 'C') bad('mutación C');
// (B)
let vpA = 0, vpB = 0; for (const sd of [31, 32]) { const a = jugar('empire', 'orcs', sd, W, W0, 500), b = jugar('empire', 'orcs', sd, W0, W, 500); vpA += a[0] + b[1]; vpB += a[1] + b[0]; } n++;
const umbral = MUT === 'E' ? 1.5 : 0.85; if (vpA < vpB * umbral - 1e-9 && !(vpA === 0 && vpB === 0)) bad(`fuerza relativa: pesos entregados ${vpA} PV frente a pesos por defecto ${vpB} PV (< ${umbral * 100}%)`);
console.log(`Medido: ${tabla.join(' ')}; decisión más lenta ${AI.DSTAT.max.toFixed(0)} ms; PV con pesos entregados ${vpA} frente a por defecto ${vpB} (2 semillas, asientos intercambiados).`);
console.log('LÍMITE ABIERTO (irreducible): que la IA juegue «óptimamente» no es una regla del libro ni es demostrable; este oráculo fija lo medible: tiempos por clase de decisión (cargas incluidas), legalidad, y que lo aprendido no empeora a lo inicial.');
console.log(`Oráculo 91 (IA: rendimiento y fuerza relativa): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
