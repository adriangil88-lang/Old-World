// Oráculo 79 (v1045) — POLÍTICA APRENDIDA DE LA IA: lo que SÍ es verificable de un decisor que aprende (la «calidad» de juego no es una regla del libro).
// (A) learn(): es EXACTAMENTE un paso de descenso de gradiente de la pérdida ½(resultado − tanh(z/2))² (z = Σ wᵢ·fᵢ): el cambio de pesos tiene la dirección de −∇L (diferencias finitas), reduce la pérdida con lr pequeño y converge en datos sintéticos separables.
// (B) pesos entregados (weights.json): NF valores finitos; la IA con esos pesos es DETERMINISTA (misma semilla → misma partida, 2 ejecuciones) y todas sus decisiones opcionales salen del decisor (aiPick con lookahead, DSTAT): hay decisiones valoradas y alguna se aparta de la opción por defecto del motor (no es siempre la primera).
// (C) la re-simulación de cada decisión alcanza la decisión forzada (DSTAT.miss/sims bajo). MUT A–D rompen la expectativa.
import fs from 'fs';
import { createGame, apply, scoreVP } from '../auto/behavior/.eng/rules.js';
import { PRESETS } from '../auto/behavior/.eng/data.js';
import * as AI from '../auto/behavior/.eng/ai.js';
const MUT = process.env.MUT || ''; let n = 0, fallos = 0; const bad = (m) => { if (fallos++ < 12) console.log('FALLO', m); };
const W = JSON.parse(fs.readFileSync(new URL('../auto/behavior/.eng/weights.json', import.meta.url), 'utf8')).weights;
// (A)
let sd = 12345; const rnd = () => ((sd = (sd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const loss = (w, f, o) => { const z = AI.valueOf(w, f), p = Math.tanh(0.5 * z); return 0.5 * (o - p) ** 2; };
for (let c = 0; c < 200; c++) { const w = Array.from({ length: AI.NF }, () => rnd() * 2 - 1), f = Array.from({ length: AI.NF }, () => rnd()), o = [1, -1, 0.5, 0.3, -0.7][c % 5]; n++;
  const lr = 1e-4, w2 = AI.learn(w, [f], o, lr); const dw = w2.map((x, i) => (x - w[i]) / lr); const eps = 1e-6;
  const g = w.map((_, i) => { const a = w.slice(), b = w.slice(); a[i] += eps; b[i] -= eps; return (loss(a, f, o) - loss(b, f, o)) / (2 * eps); }); // ∇L
  // dirección: dw = −2·∇L (el factor 2 absorbe el 0,5 de tanh(z/2); es una constante positiva)
  const k = MUT === 'A' ? -1 : MUT === 'B' ? 1 : 2; let maxe = 0, ref = 0; for (let i = 0; i < AI.NF; i++) { maxe = Math.max(maxe, Math.abs(dw[i] + k * g[i])); ref = Math.max(ref, Math.abs(g[i])); }
  if (maxe > 1e-4 * Math.max(1, ref) + 1e-6) bad(`learn: el paso no es −2·∇L (error ${maxe.toExponential(2)}, |∇L| ${ref.toExponential(2)}) c=${c}`);
  const lr2 = 0.01, w3 = AI.learn(w, [f], o, lr2); if (ref > 1e-3 && !(loss(w3, f, o) < loss(w, f, o))) bad(`learn: con lr ${lr2} la pérdida no baja (c=${c})`); }
{ n++; let w = Array(AI.NF).fill(0); const data = Array.from({ length: 300 }, () => { const f = Array.from({ length: AI.NF }, () => rnd()); return [f, f[0] > 0.5 ? 1 : -1]; });
  for (let ep = 0; ep < (MUT === 'C' ? 0 : 60); ep++) for (const [f, o] of data) w = AI.learn(w, [f], o, 0.05); const acc = data.filter(([f, o]) => Math.sign(AI.valueOf(w, f) - AI.valueOf(w, Array(AI.NF).fill(0.5))) === o || Math.abs(AI.valueOf(w, f)) < 1e-9 && false).length / data.length;
  const pred = data.filter(([f, o]) => Math.sign(AI.valueOf(w, f) - w.reduce((a, x, i) => a + x * 0.5, 0)) === o).length / data.length; if (pred < 0.9) bad(`learn: tras entrenar con resultado = signo de f0 la precisión es ${(pred * 100).toFixed(0)}% (<90%)`); if (!(w[0] > 0)) bad('learn: el peso de la característica decisiva no es positivo'); }
// (B)
n++; if (W.length !== AI.NF || W.some((x) => !Number.isFinite(x))) bad(`weights.json: ${W.length} pesos (NF ${AI.NF}) o no finitos`);
const jugar = (fa, fb, seed, w, limit = 500) => { const s = createGame({ seed, armies: [PRESETS[fa][limit], PRESETS[fb][limit]], factions: [fa, fb], limit, scn: undefined, comp: 'open', sec: 'none' });
  for (let g = 0; s.stirDep && s.stirDep.phase !== 'done' && g < 20; g++) apply(s, { t: 'stirAuto', player: s.stirDep.turn }); apply(s, { t: 'ready', player: 0 }); apply(s, { t: 'ready', player: 1 });
  const cfg = [{ weights: w, level: AI.LEVELS.medium, rng: AI.mkRng(seed * 7 + 1) }, { weights: w, level: AI.LEVELS.medium, rng: AI.mkRng(seed * 13 + 5) }];
  for (let k = 0; s.phase !== 'over' && k < 40; k++) AI.playAITurn(s, cfg[s.active]); if (s.phase !== 'over') apply(s, { t: 'endPhase' }); return [scoreVP(s, 0), scoreVP(s, 1), s.turn]; };
Object.assign(AI.DSTAT, { n: 0, ms: 0, max: 0, sims: 0, miss: 0, div: 0, byKind: {} });
const r1 = jugar('empire', 'orcs', 3, W), r2 = jugar('empire', 'orcs', 3, MUT === 'D' ? W.map((x) => x + 0.001) : W); n++;
if (String(r1) !== String(r2) && MUT !== 'D') bad(`la IA no es determinista: ${r1} frente a ${r2} con la misma semilla`); if (MUT === 'D' && String(r1) === String(r2)) bad('(MUT D) pesos distintos dan la misma partida');
const dec = AI.DSTAT.n, alt = Object.values(AI.DSTAT.byKind).reduce((a, b) => a + b.alt, 0); n++;
if (dec === 0) bad('la IA no tomó ninguna decisión valorada por el decisor aprendido en 2 partidas'); if (alt === 0) bad(`de ${dec} decisiones del decisor, ninguna se aparta de la opción por defecto (¿siempre la primera?)`);
n++; const rate = AI.DSTAT.sims ? AI.DSTAT.miss / AI.DSTAT.sims : 0; if (rate > 0.35) bad(`re-simulaciones que no alcanzan la decisión forzada: ${(rate * 100).toFixed(0)}% (${AI.DSTAT.miss}/${AI.DSTAT.sims}); umbral 35%`);
console.log(`Medido (informativo): ${dec} decisiones valoradas, ${alt} distintas de la opción por defecto; re-simulaciones sin alcanzar la decisión ${(rate * 100).toFixed(0)}%; divergencias de azar ${AI.DSTAT.div}.`);
console.log('LÍMITE ABIERTO: la OPTIMALIDAD del juego de la IA no es una regla del libro y no se puede demostrar con un oráculo; en 8 partidas de 500 pts contra una política nula (pesos 0) la mayoría acaba 0–0 y no discrimina. Se audita su mecánica (aprendizaje exacto, determinismo, decisiones del decisor, legalidad por construcción en aiPick) y el oráculo de cada decisión con regla propia (p. ej. oráculo 75).');
console.log(`Oráculo 79 (Política aprendida): ${n} comprobaciones · ${fallos} fallos`);
process.exitCode = fallos ? 1 : 0;
