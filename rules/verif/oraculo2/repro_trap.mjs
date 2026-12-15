// uso: node repro.mjs <semilla> <puntos> [tol]  → para en la primera violación de solape y vuelca el detalle
import fs from 'node:fs';
import { createGame, apply, alive, D } from '../../../app/js/rules.js';
import { PRESETS } from '../../../app/js/data.js';
import { nextAction, mkRng, LEVELS } from '../../../app/js/ai.js';
import * as G from '../../../app/js/geom.js';
const w = JSON.parse(fs.readFileSync(new URL('../../../app/weights.json', import.meta.url))).weights;
const seed = +process.argv[2], PTS = +process.argv[3] || 1000, TOL = +(process.argv[4] ?? 0.15);
const FA = Object.keys(PRESETS), fa = FA[(seed * 3) % FA.length], fb = FA[(seed * 7 + 5) % FA.length];
const toP = (P) => P.map((p) => [p.x, p.y]); const box = (u) => (G.skActive(u) ? G.mpRects(u).map(toP) : [toP(G.corners(u))]);
function dep(A, B) { let m = 1e9; for (const P of [A, B]) for (let i = 0; i < P.length; i++) { const e = [P[(i + 1) % P.length][0] - P[i][0], P[(i + 1) % P.length][1] - P[i][1]], L = Math.hypot(...e) || 1, ax = [-e[1] / L, e[0] / L]; const pr = (Q) => { const v = Q.map((p) => p[0] * ax[0] + p[1] * ax[1]); return [Math.min(...v), Math.max(...v)]; }; const [a0, a1] = pr(A), [b0, b1] = pr(B); m = Math.min(m, Math.min(a1, b1) - Math.max(a0, b0)); } return m; }
const depth = (As, Bs) => Math.max(...As.flatMap((A) => Bs.map((B) => dep(A, B))));
const s = createGame({ seed, armies: [PRESETS[fa][PTS], PRESETS[fb][PTS]], factions: [fa, fb], limit: PTS, tmode: 'random', sec: 'none', gend: 'fixed', tsize: 'min' });
apply(s, { t: 'ready', player: 0 }); apply(s, { t: 'ready', player: 1 });
const cf = [{ weights: w, level: LEVELS.medium, rng: mkRng(seed) }, { weights: w, level: LEVELS.medium, rng: mkRng(seed + 9) }]; const st = { done: new Set() }; let k = 0, last = -1; const snap = () => Object.fromEntries(alive(s).map((u) => [u.id, [u.x, u.y, u.face, u.models, u.fleeing]]));
while (s.phase !== 'over' && k++ < 3000) {
  if (s.active !== last) { st.done.clear(); last = s.active; }
  if (process.env.TRAP && k === +process.env.TRAP) { const u = s.units.find((x) => x.id === process.env.TID); let vy = u.y; for (const key of ['x', 'y', 'face', 'models', 'files']) { let vv = u[key]; Object.defineProperty(u, key, { get: () => vv, set: (v) => { if (Math.abs(v - vv) > 0.01) console.log('SET', key, vv, '->', v, new Error().stack.split('\n').slice(2, 6).map((l) => l.trim().slice(0, 90)).join(' | ')); vv = v; }, enumerable: true, configurable: true }); } }
  const ph = s.phase, a = nextAction(s, cf[s.active], st), pre = snap(), nlog = s.log.length; const r = apply(s, a); if (!r.ok) apply(s, { t: 'endPhase' }); if (a.t === 'endPhase' && ph !== s.phase) st.done.clear();
  const L = alive(s).filter((u) => !u.reserved && Number.isFinite(u.x) && (!u.fleeing || process.env.CONFLEE) && !u.gW);
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const A = L[i], B = L[j]; if ((A.x - B.x) ** 2 + (A.y - B.y) ** 2 > 1600) continue; const d = depth(box(A), box(B)); if (d > TOL) {
    console.log(`paso ${k} fase ${ph} turno ${s.turn} activo ${s.active} acción ${JSON.stringify(a).slice(0, 160)} · profundidad ${d.toFixed(2)}"`);
    for (const u of [A, B]) console.log(' ', u.id, u.name, u.type, `x${u.x.toFixed(2)} y${u.y.toFixed(2)} f${u.face.toFixed(2)} models ${u.models} dims`, JSON.stringify(G.dims(u)), 'antes', JSON.stringify(pre[u.id]), 'owner', u.owner, 'dsp', u.dsp, 'joined', (u.joined || []).length, 'charged', u.charged, 'fleeing', u.fleeing);
    console.log(s.log.slice(nlog).join('\n')); process.exit(0); } }
}
console.log('sin violación');
