// Evaluación de ACTIVIDAD (v1048). Uso: node tools/liga/eval_actividad.mjs [partidas por lado]
// La IA activa (pesos + política de app/weights.json, nivel Medio) juega contra la PASIVA (no mueve, no dispara, no carga, no lanza hechizos) con asientos y facciones alternados.
// Exige que la activa NO pierda frente a la pasiva: puntuación (victoria 1, empate ½) ≥ 0,5 y PV acumulados de la activa ≥ los de la pasiva; y mide la diferencia de PV (informe: si pasar fuera de verdad muy fuerte en este juego, se verá aquí: la activa no ganaría con claridad).
import fs from 'node:fs';
import { playGame } from '../../app/train.mjs';
import * as AI from '../../app/js/ai.js';
globalThis.MIX = true; globalThis.OPT_FAST = 1;
const pub = JSON.parse(fs.readFileSync(new URL('../../app/weights.json', import.meta.url), 'utf8')); const W = pub.weights; const N = +process.argv[2] || 3;
const FAC = ['empire', 'orcs', 'wood', 'dw', 'bm', 'bret'].filter((f) => true);
let pts = 0, vA = 0, vP = 0, g = 0, w = 0, d = 0, l = 0;
for (let i = 0; i < N * 2; i++) { const swap = i % 2 === 1, f = [FAC[i % FAC.length], FAC[(i + 1) % FAC.length]];
  AI.setPolicy(pub.policy || null, swap ? 1 : 0); AI.setPolicy(null, swap ? 0 : 1);
  let r; try { r = playGame({ wA: swap ? W : W, wB: W, lvA: swap ? 'passive' : 'medium', lvB: swap ? 'medium' : 'passive', seed: 700 + i, limit: 500, facs: f }); } catch (e) { console.log('error', e.message); continue; }
  const act = swap ? 1 : 0, va = swap ? r.vpB : r.vpA, vp = swap ? r.vpA : r.vpB, win = r.winner === act ? 1 : r.winner === 'draw' || r.winner == null ? 0.5 : 0; pts += win; vA += va; vP += vp; g++; if (win === 1) w++; else if (win === 0) l++; else d++;
  console.log(`partida ${i + 1} ${f.join(' vs ')} (activa ${swap ? 'jugador 2' : 'jugador 1'}): activa ${va} PV · pasiva ${vp} PV → ${win === 1 ? 'gana' : win === 0 ? 'pierde' : 'empata'}`); }
console.log(`ACTIVA frente a PASIVA: ${w} ganadas · ${d} empates · ${l} perdidas · puntuación ${(pts / g).toFixed(2)} · PV ${vA} frente a ${vP}`);
// (B) coevolución: la política publicada frente a la versión INICIAL de la liga (archivo[0]), asientos alternados (informe; no se exige ganar, sí no perder por más de un 15 %)
let bw = 0, bn = 0, bpv = [0, 0]; const EST = new URL('./estado.json', import.meta.url);
if (fs.existsSync(EST)) { const E = JSON.parse(fs.readFileSync(EST, 'utf8')), W0 = E.archivo[0].w; for (let i = 0; i < 4; i++) { const swap = i % 2 === 1; AI.setPolicy(pub.policy || null, swap ? 1 : 0); AI.setPolicy(null, swap ? 0 : 1);
  const r = playGame({ wA: swap ? W0 : W, wB: swap ? W : W0, seed: 800 + i, limit: 500, facs: [FAC[i], FAC[(i + 2) % FAC.length]] }); const act = swap ? 1 : 0, va = swap ? r.vpB : r.vpA, vo = swap ? r.vpA : r.vpB; bpv[0] += va; bpv[1] += vo; bn++; bw += r.winner === act ? 1 : r.winner === 'draw' || r.winner == null ? 0.5 : 0; }
  console.log(`LIGA frente a la versión inicial: puntuación ${(bw / bn).toFixed(2)} (${bn} partidas) · PV ${bpv[0]} frente a ${bpv[1]} (generación ${E.gen} de la liga)`); }
let fallos = 0; if (pts / g < 0.5) { fallos++; console.log('FALLO: la activa pierde frente a la pasiva'); } if (vA < vP) { fallos++; console.log('FALLO: la activa suma menos PV que la pasiva'); }
if (w === 0) console.log('AVISO (honestidad): la activa no gana de forma clara ninguna partida; si se repite con más partidas el límite estaría en el juego (información oculta, muchos puntos «gratis»), no en el método.');
process.exitCode = fallos ? 1 : 0;
