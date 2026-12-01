// v909 H4: ayudas comunes de las sondas K (escenarios de Escaramuza con campeón).
import { R, DATA } from './k_lib.mjs';
export const X = await import('../verif/auto/behavior/lib3.mjs');
export const L = await import('../verif/auto/behavior/lib.mjs');
export const { game, U, put, cur } = X;
export const { asks, msgs, withSr } = L;
export const PI = Math.PI;
export const CORE = 'core.txt', FAQ = 'faq_core.txt', RJ = 'rules.js';
// unidad de Escaramuzadores con campeón, n modelos, disposición `lay`, mirando al sur (+y) para que "frente" sea y creciente
export function mk(n = 7, lay = 'line', o = {}) {
  const s = game([{ type: o.type || 'emp_archers', models: n, champ: true }, ...(o.extra || [])], [{ type: 'orc_boyz', models: 10 }], { f: ['empire', 'orcs'], phase: o.phase || 'move', active: o.active ?? 0, turn: 2 });
  const a = put(U(s, o.type || 'emp_archers', 0), 36, o.y ?? 20, PI / 2), e = put(U(s, 'orc_boyz', 1), 36, o.ey ?? 46, -PI / 2);
  a.sp = 1; a.spPref = 1; cur(s); R.skSetPts(a, R.skLayout(a, lay, a.x, a.y, a.face)); a.champ = true; return { s, a, e };
}
export const pts = (u) => R.modelPts(u).map((p) => ({ x: p.x, y: p.y }));
export const same = (p, q) => Math.hypot(p.x - q.x, p.y - q.y) < 0.02;
export const has = (arr, p) => arr.some((q) => same(p, q));
