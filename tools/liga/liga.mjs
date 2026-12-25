// Liga de COEVOLUCIÓN (autojuego) — v1048. Uso: node tools/liga/liga.mjs [generaciones] [partidas por agente]   (reanuda desde tools/liga/estado.json; escribe tools/liga/estado.json y, con --publicar, app/weights.json)
// · Población de agentes {pesos, ρ} + ARCHIVO de versiones anteriores de sí misma + rival PASIVO: cada agente entrena contra una mezcla (50 % archivo, 30 % población, 20 % pasivo): con rivales que actúan, pasar deja de ser óptimo.
// · ENTROPÍA: la política elige por softmax con temperatura ρ·(hueco típico de la clase de decisión); la aptitud de un agente suma un bonus α·H (entropía media de sus decisiones con opciones parecidas): la variación sale del aprendizaje (ρ evoluciona), no de un ruido fijo.
// · EXPERT ITERATION: en una partida por agente se registran, para cada decisión a mitad de acción, los rasgos de «solo la opción» y el valor tras la BÚSQUEDA hacia delante (ai.js, XLOG); distill() ajusta los pesos para imitar la búsqueda; se repite cada generación.
// · RECOMPENSA POR OBJETIVOS: el retorno de la partida es resultado + mejoras de la ventaja de objetivos y de la ventaja de «decisión forzada» (huidas, enemigos caros trabados por unidades baratas) entre turnos (ai.js, shapedReturn): se premia la ventaja que producen, no hacerlas.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { playGame } from '../../app/train.mjs';
import * as AI from '../../app/js/ai.js';
import { PRESETS } from '../../app/js/data.js';
globalThis.MIX = true; globalThis.OPT_FAST = 1;
const DIR = fileURLToPath(new URL('.', import.meta.url)), EST = DIR + 'estado.json', PUB = fileURLToPath(new URL('../../app/weights.json', import.meta.url));
const argv = process.argv.slice(2).filter((x) => !x.startsWith('--')), PUBLICAR = process.argv.includes('--publicar');
const GENS = argv[0] !== undefined ? +argv[0] : 1, GAMES = +argv[1] || 2, ALPHA = 0.15, LIM = 500, RHOS = [0.3, 0.6, 1, 1.5];
const NF = AI.NF, rng = AI.mkRng(20261225 + (fs.existsSync(EST) ? JSON.parse(fs.readFileSync(EST, 'utf8')).gen * 977 : 0)), gauss = () => Math.sqrt(-2 * Math.log(rng() + 1e-9)) * Math.cos(2 * Math.PI * rng());
const base = JSON.parse(fs.readFileSync(PUB, 'utf8')); const W0 = (base.weights || AI.DEFAULT_WEIGHTS).slice(); while (W0.length < NF) W0.push(AI.DEFAULT_WEIGHTS[W0.length]);
let E = fs.existsSync(EST) ? JSON.parse(fs.readFileSync(EST, 'utf8')) : { gen: 0, archivo: [{ w: W0, rho: 0, gen: 0 }], pop: [], gap: {}, hist: [] };
if (!E.pop.length) E.pop = [{ w: W0.slice(), rho: 0.6 }, { w: AI.DEFAULT_WEIGHTS.slice(), rho: 0.6 }, { w: W0.map((x) => x + 0.3 * gauss()), rho: 1 }, { w: W0.map((x) => x + 0.3 * gauss()), rho: 0.3 }];
const pick = (a) => a[Math.floor(rng() * a.length)];
const medianGap = (arr) => { const s = arr.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : 0; };
const PAIRS = Object.keys(PRESETS);
function partida(a, b, lvB, seed, swap, xlog) { // a: agente que entrena; b: rival {w,rho} (o null = pasivo)
  AI.setPolicy({ rho: a.rho, gap: E.gap }, swap ? 1 : 0); AI.setPolicy(b ? { rho: b.rho, gap: E.gap } : { rho: 0, gap: {} }, swap ? 0 : 1);
  Object.assign(AI.DSTAT, { n: 0, ms: 0, max: 0, sims: 0, miss: 0, div: 0, byKind: {} }); globalThis.XLOG = xlog ? { recs: [] } : null;
  const adv = [[], []], rec = [[], []]; const me = swap ? 1 : 0;
  const r = playGame({ wA: swap ? (b ? b.w : a.w) : a.w, wB: swap ? a.w : (b ? b.w : a.w), lvA: swap ? lvB : 'medium', lvB: swap ? 'medium' : lvB, seed, limit: LIM, facs: [PAIRS[seed % PAIRS.length], PAIRS[(seed * 7 + 3) % PAIRS.length]],
    onPly: (s) => { const q = 1 - s.active; if (s.phase !== 'over') adv[q].push(AI.advantages(s, q)); rec[q].push(AI.features(s, q)); } });
  const s = r.s, win = r.winner === me ? 1 : r.winner === 'draw' || r.winner == null ? 0.5 : 0;
  const outc = AI.outcomeFor(s, me), R = AI.shapedReturn(outc, adv[me], null, LIM);
  const st = Object.values(AI.DSTAT.byKind); const H = st.reduce((t, k) => t + (k.H || 0), 0), nH = st.reduce((t, k) => t + (k.sto || 0), 0);
  const gaps = {}; for (const [k, v] of Object.entries(AI.DSTAT.byKind)) if (v.gaps?.length) gaps[k] = v.gaps;
  const xr = globalThis.XLOG?.recs?.filter((x) => x.p === me) || []; globalThis.XLOG = null;
  return { win, R, rec: rec[me], H: nH ? H / nH : 0, nH, gaps, xr, vp: [r.vpA, r.vpB], me };
}
const t0 = Date.now();
for (let g = 0; g < GENS; g++) {
  const gapAcc = {}, res = [];
  for (let ai = 0; ai < E.pop.length; ai++) {
    const a = E.pop[ai]; let score = 0, Hs = 0, nn = 0, pasivas = 0, vsPas = 0; const recsAll = [], xAll = []; let Rm = 0;
    for (let k = 0; k < GAMES; k++) {
      const u = rng(); const rival = u < 0.5 ? pick(E.archivo) : u < 0.8 ? pick(E.pop.filter((x, j) => j !== ai)) : null; const pas = rival === null;
      const seed = 5000 + E.gen * 100 + ai * 10 + k, o = partida(a, rival, pas ? 'passive' : 'medium', seed, k % 2 === 1, k === 0);
      score += o.win; nn++; Hs += o.H; Rm += o.R; if (pas) { pasivas++; vsPas += o.win; }
      recsAll.push([o.rec, o.R]); xAll.push(...o.xr); for (const [kk, v] of Object.entries(o.gaps)) (gapAcc[kk] ||= []).push(...v);
    }
    // aprendizaje del agente: gradiente con la recompensa por objetivos + destilación de la búsqueda
    let w = a.w; for (const [rec, R] of recsAll) w = AI.learn(w, rec, R, 0.02); if (xAll.length) w = AI.distill(w, xAll, 0.01);
    res.push({ ai, w, fit: score / nn + ALPHA * Math.min(1, (Hs / nn) / Math.log(2)), win: score / nn, H: Hs / nn, vsPas: pasivas ? vsPas / pasivas : null, nx: xAll.length });
  }
  // actualización de la población: aprenden todos; el peor se sustituye por una mutación del mejor (coevolución); el mejor entra en el archivo
  for (const r of res) E.pop[r.ai].w = r.w;
  res.sort((x, y) => y.fit - x.fit); const mejor = E.pop[res[0].ai], peor = E.pop[res[res.length - 1].ai];
  E.archivo.push({ w: mejor.w.slice(), rho: mejor.rho, gen: E.gen + 1 }); if (E.archivo.length > 12) E.archivo.splice(1, 1);
  peor.w = mejor.w.map((x) => x + 0.12 * gauss()); peor.rho = pick(RHOS);
  for (const x of E.pop) if (rng() < 0.25) x.rho = pick(RHOS);
  for (const [k, v] of Object.entries(gapAcc)) { const m = medianGap(v); if (m > 0) E.gap[k] = +(0.5 * (E.gap[k] ?? m) + 0.5 * m).toFixed(4); }
  E.gen++; const resumen = { gen: E.gen, fit: res.map((r) => +r.fit.toFixed(3)), win: res.map((r) => +r.win.toFixed(2)), H: res.map((r) => +r.H.toFixed(3)), vsPas: res.map((r) => r.vsPas), nx: res.map((r) => r.nx), rho: E.pop.map((x) => x.rho), s: (Date.now() - t0) / 1000 | 0 };
  E.hist.push(resumen); console.log('gen', JSON.stringify(resumen)); fs.writeFileSync(EST, JSON.stringify(E));
}
if (PUBLICAR) { const m = E.pop.map((x, i) => [x, E.hist.at(-1)?.fit?.[i] ?? 0]).sort((a, b) => b[1] - a[1])[0][0]; const out = { ...base, weights: m.w, policy: { rho: m.rho, gap: E.gap }, liga: { gen: E.gen, archivo: E.archivo.length, trainedAt: new Date().toISOString() } }; fs.writeFileSync(PUB, JSON.stringify(out, null, 1)); console.log('publicado en app/weights.json'); }
