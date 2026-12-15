// v945 — semillas de partidas IA vs IA en las que el oráculo 2 halló solapes (carga que no puede alinearse, contracarga que gira sobre una unidad amiga,
// unidad que mueve a un destino que los movimientos obligatorios —huidas— ocupan después). Se rejuegan hasta el paso indicado sin ninguna unidad solapada.
import fs from 'node:fs';
import { T, eq, R, DATA, GEOM } from '../lib.mjs';
import { AI } from '../engine.mjs';
import { pathToFileURL } from 'node:url';
const W = JSON.parse(fs.readFileSync(new URL('../.eng/weights.json', import.meta.url))).weights;
const run = (seed, fa, fb, lim, pasos) => {
  const s = R.createGame({ seed, armies: [DATA.PRESETS[fa][lim], DATA.PRESETS[fb][lim]], factions: [fa, fb], limit: lim, tmode: 'random', sec: 'none', gend: 'fixed', tsize: 'min' });
  R.apply(s, { t: 'ready', player: 0 }); R.apply(s, { t: 'ready', player: 1 });
  const cf = [{ weights: W, level: AI.LEVELS.medium, rng: AI.mkRng(seed) }, { weights: W, level: AI.LEVELS.medium, rng: AI.mkRng(seed + 9) }], st = { done: new Set() }; let k = 0, last = -1; const bad = [];
  while (s.phase !== 'over' && k++ < pasos) {
    if (s.active !== last) { st.done.clear(); last = s.active; }
    const ph = s.phase, a = AI.nextAction(s, cf[s.active], st), r = R.apply(s, a); if (!r.ok) R.apply(s, { t: 'endPhase' }); if (a.t === 'endPhase' && ph !== s.phase) st.done.clear();
    const L = s.units.filter((u) => u.models > 0 && !u.reserved && !u.gW && Number.isFinite(u.x));
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (GEOM.footOverlap(L[i], L[j], 0.15)) bad.push(`paso ${k}: ${L[i].name} / ${L[j].name}`);
  }
  return bad;
};
T('oraculo2-partidas-sin-solapes', 'Core p.125 / p.128 / p.167', 'cuatro partidas IA vs IA que antes acababan con unidades solapadas (carga sin alinear, contracarga, huida) ya no las tienen', () => {
  eq(run(153, 'tk', 'dm', 1000, 25), [], 'semilla 153 (carga que no puede alinearse)');
  eq(run(303, 'lm', 'woc', 1000, 10), [], 'semilla 303 (contracarga sin avance)');
  eq(run(450, 'sk', 'he', 2000, 80), [], 'semilla 450 (huida sobre el destino de otra unidad)');
});
