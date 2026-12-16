// Oráculo 2: partidas IA vs IA con invariantes recalculados desde el reglamento (geometría y movimiento propios, sin reutilizar la lógica del motor).
// uso: node partidas.mjs <partidas> <semilla0> [puntos]
import fs from 'node:fs';
import { createGame, apply, alive, D, altRun } from '../../../app/js/rules.js';
import { PRESETS } from '../../../app/js/data.js';
import { nextAction, mkRng, LEVELS } from '../../../app/js/ai.js';
import * as G from '../../../app/js/geom.js';
const w = JSON.parse(fs.readFileSync(new URL('../../../app/weights.json', import.meta.url))).weights;
const N = +process.argv[2] || 10, S0 = +process.argv[3] || 1, PTS = +process.argv[4] || 1000;
const FA = Object.keys(PRESETS), viol = {}, SCN = process.env.SCN || undefined; // SCN=leonen|hollum|… juega ese escenario (mesa y terreno propios; despliegue alterno resuelto con altRun)
const V = (id, g, step, msg) => { (viol[id] ||= []).push(`p${g} paso ${step}: ${msg}`); };
// rectángulo orientado (peana de la unidad) y SAT propio
// huella real de la unidad (polígono convexo: bloque, lanza o casco de escaramuzadores) y SAT propio sobre sus aristas
const toP = (P) => P.map((p) => [p.x, p.y]);
const box = (u) => (G.skActive(u) ? G.mpRects(u).map(toP) : [toP(G.corners(u))]); // escaramuzadores sueltos: una peana por modelo (Core p.184); el resto, la huella real convexa
function sat(A, B, tol) { for (const P of [A, B]) for (let i = 0; i < P.length; i++) { const e = [P[(i + 1) % P.length][0] - P[i][0], P[(i + 1) % P.length][1] - P[i][1]], L = Math.hypot(...e) || 1, ax = [-e[1] / L, e[0] / L]; const pr = (Q) => { const v = Q.map((p) => p[0] * ax[0] + p[1] * ax[1]); return [Math.min(...v), Math.max(...v)]; }; const [a0, a1] = pr(A), [b0, b1] = pr(B); if (Math.min(a1, b1) - Math.max(a0, b0) <= tol) return false; } return true; }
const overlap = (As, Bs, tol) => As.some((A) => Bs.some((B) => sat(A, B, tol)));
let partidas = 0, pasos = 0;
for (let g = 0; g < N; g++) {
  const seed = S0 + g, fa = FA[(seed * 3) % FA.length], fb = FA[(seed * 7 + 5) % FA.length];
  let s; try { s = createGame({ seed, armies: [PRESETS[fa][PTS], PRESETS[fb][PTS]], factions: [fa, fb], limit: PTS, scn: SCN, tmode: 'random', sec: 'none', gend: 'fixed', ...(SCN ? {} : { tsize: 'min' }) }); } catch (e) { V('EXC', g, 0, `${fa}/${fb} createGame ${e.message}`); continue; }
  if (s.alt) altRun(s);
  apply(s, { t: 'ready', player: 0 }); apply(s, { t: 'ready', player: 1 });
  const cf = [{ weights: w, level: LEVELS.medium, rng: mkRng(seed) }, { weights: w, level: LEVELS.medium, rng: mkRng(seed + 9) }]; const st = { done: new Set() }; let k = 0, last = -1;
  while (s.phase !== 'over' && k++ < 3000) {
    if (s.active !== last) { st.done.clear(); last = s.active; }
    const ph = s.phase; let a; try { a = nextAction(s, cf[s.active], st); } catch (e) { V('EXC', g, k, `${fa}/${fb} IA ${e.message}`); break; }
    const before = a.t === 'move' ? (() => { const u = s.units.find((x) => x.id === a.id); return u ? { x: u.x, y: u.y, m: u.models, id: u.id } : null; })() : null;
    let r; try { r = apply(s, a); } catch (e) { V('EXC', g, k, `${fa}/${fb} apply ${a.t} ${e.message}`); break; }
    if (!r.ok) apply(s, { t: 'endPhase' });
    if (a.t === 'endPhase' && ph !== s.phase) st.done.clear();
    pasos++;
    const L = alive(s).filter((u) => !u.reserved && Number.isFinite(u.x) && !u.gW);
    // MOV: desplazamiento del centro ≤ 2×M (marcha) o M (movimiento normal) + holgura de rueda/reforma
    if (before && r.ok) { const u = s.units.find((x) => x.id === before.id); if (u && u.models > 0) { const d = Math.hypot(u.x - before.x, u.y - before.y), dd = D(u), M = Math.max(dd.M || 0, dd.fly || 0, dd.fM || 0); const cap = (a.march ? 2 : 1) * M * (u.swift ? 2 : 1) + 6; if (d > cap && !u.fleeing) V('MOV', g, k, `${fa}/${fb} ${u.name} mueve ${d.toFixed(1)}" con M${M}${a.march ? ' (marcha)' : ''}`); } }
    for (const u of L) {
      if (!u.fleeing && (u.x < -1 || u.y < -1 || u.x > s.tw + 1 || u.y > s.th + 1)) V('MESA', g, k, `${fa}/${fb} ${u.name} fuera de la mesa (${u.x.toFixed(1)},${u.y.toFixed(1)})`);
      if (u.models < 0 || u.wounds < 0) V('NEG', g, k, `${u.name} models=${u.models} wounds=${u.wounds}`);
    }
    // SOLAPE (SAT propio): dos unidades en juego no pueden ocupar el mismo espacio; solo cuando acaba una acción de movimiento/carga/combate
    if (['move', 'charge', 'chargeAll', 'endPhase'].includes(a.t)) for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const A = L[i], B = L[j]; if (A.type === B.type && A.owner === B.owner && A.hostId) continue; const dx = A.x - B.x, dy = A.y - B.y; if (dx * dx + dy * dy > 40 * 40) continue; if (overlap(box(A), box(B), 0.15)) V(A.owner === B.owner ? 'SOLAPE-AMIGO' : 'SOLAPE-ENEMIGO', g, k, `${fa}/${fb} ${A.name} y ${B.name} se solapan (${a.t})`); }
  }
  if (s.phase !== 'over') V('FIN', g, k, `${fa}/${fb} no termina (fase ${s.phase})`);
  partidas++;
}
const ids = Object.keys(viol).sort();
console.log(`partidas ${partidas} · pasos ${pasos} · tipos de violación ${ids.length}`);
for (const id of ids) { console.log(`${id}: ${viol[id].length}`); for (const m of viol[id].slice(0, 6)) console.log('   ' + m); }
fs.writeFileSync(new URL(`./informe_${S0}_${N}.json`, import.meta.url), JSON.stringify(viol, null, 1));
