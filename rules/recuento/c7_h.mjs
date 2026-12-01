// v900 — Fase C7: ayudantes compartidos por los cuatro libros (combate, disparo, conjuro, composición). Sin estado global propio.
import { c5, R, DATA, UN, game, U, put, cur, engage, charged, fight, msgs, resetDice, diceAll, dice, GEOM, withoutSr, wsl, mk, eff, cost, castThr, caster, asks, join, blows, shotOf, saveThr } from './c7_lib.mjs';
export const A_ = (arr, lim = 2000, list = 'grand') => DATA.armyIssues(arr, lim, 'open', list);
export const hit = (arr, lim, list, rx) => A_(arr, lim, list).some((x) => rx.test(x));
// fila «superar el límite se avisa» + «dentro del límite es legal»
export const lim2 = (txt, ref, bad, good, lim, list, rx, loc, limGood) => {
  c5(`${txt}: superar el límite se avisa`, ref, () => hit(bad, lim, list, rx) || `sin aviso ${rx}: [${A_(bad, lim, list).join(' | ')}]`, loc);
  c5(`${txt}: dentro del límite es legal`, ref, () => !hit(good, limGood ?? lim, list, rx) || `aviso inesperado: [${A_(good, limGood ?? lim, list).filter((x) => rx.test(x)).join(' | ')}]`, loc);
};
// duelo: a (unidad atacante) contra d en combate, con carga opcional; devuelve {s,a,e,m,log}
export const melee = (aT, aX, dT, dX, o = {}) => {
  const f = o.f || [UN[aT].faction, UN[dT].faction], ls = o.lists || ['grand', 'grand'];
  const s = game([{ type: aT, models: aX, ...(o.ax || {}) }, ...(o.extraA || [])], [{ type: dT, models: dX, ...(o.dx || {}) }, ...(o.extraD || [])], { f, lists: ls, phase: 'combat', ...(o.g || {}) });
  const a = U(s, aT, 0), e = U(s, dT, 1); engage(s, a, e); if (o.charge) { charged(s, a, e, o.charge); a.impactPend = { t: e.id, dist: o.charge }; }
  cur(s); o.pre?.(s, a, e); resetDice(); if (o.q) dice(o.q); diceAll(o.d ?? 4); const w = wsl(() => fight(s, [])); return { s, a, e, m: msgs(w.r), log: w.log };
};
// ¿la regla `rule` cambia el resultado? ejecuta fn() con y sin la regla (withoutSr) y devuelve [con, sin]
export const ab = (type, rule, fn) => [fn(), withoutSr(type, rule, fn)];
// disparo: necesita X para impactar
export const shootNeed = (aT, aN, tT, tN, dist, o = {}) => { const s = game([{ type: aT, models: aN, ...(o.ax || {}) }], [{ type: tT, models: tN, ...(o.tx || {}) }], { f: [UN[aT].faction, UN[tT].faction], phase: 'shoot', lists: ['grand', 'grand'], terrain: o.terrain || [] }); const A = U(s, aT, 0), T = U(s, tT, 1); put(A, 36, 44); put(T, 36, 44 - dist, Math.PI / 2); cur(s); o.pre?.(s, A, T); return shotOf(s, A, T).need; };
export const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;
