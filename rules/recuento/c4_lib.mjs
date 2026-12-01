// v896 — Fase C4: infraestructura (genera rules/recuento/c4_veredictos.tsv ejecutando el motor real; variable de salida propia C4_OUT, nunca pisa otros TSV).
// Cada veredicto se AÑADE al TSV en cuanto se emite (appendFileSync).
import fs from 'node:fs';
import { R, DATA, find, DL, RL, AL } from './c3_lib.mjs';
import { eff, statsRow, cost, K } from './c3_lib.mjs';
import { game, U, cur, ok, eq, dice, diceAll, resetDice, engage, charged, fight, blows, msgs, put, all, join, asks, shotOf, GEOM } from '../verif/auto/behavior/lib3.mjs';
import { pair, resolve, wsl, prof, saveThr, castThr, caster, moveStart, strategy, withSr, by, D as DD, withoutSr } from '../verif/auto/behavior/lib3.mjs';
export { R, DATA, game, U, cur, ok, eq, dice, diceAll, resetDice, engage, charged, fight, blows, msgs, put, all, join, asks, shotOf, GEOM, pair, resolve, wsl, prof, saveThr, castThr, caster, moveStart, strategy, withSr, withoutSr, by, DL, RL, AL, find, eff, statsRow, cost, K };
export const UN = DATA.UNITS;
const ROOT = new URL('../../', import.meta.url).pathname;
export const OUT = process.env.C4_OUT || new URL('./c4_veredictos.tsv', import.meta.url).pathname;
export const rows = []; const counts = {}; let cb = { libro: '', pre: '' };
export const setBook = (libro, pre) => { cb = { libro, pre }; counts[pre] = counts[pre] || 0; };
export const begin = () => { fs.writeFileSync(OUT, 'libro\tid\tclase\tmetodo\tfile:line\tnota\n'); for (const k of Object.keys(counts)) counts[k] = 0; rows.length = 0; };
const esc = (s) => String(s).replace(/[\t\n\r]+/g, ' ');
const lnOf = (L, rx) => { for (let i = 0; i < L.length; i++) if (rx.test(L[i])) return i + 1; return 0; };
export const dl = (rx) => { const n = lnOf(DL, rx); return n ? `app/js/data.js:${n}` : 'app/js/data.js:?'; };
export const rl = (rx) => { const n = lnOf(RL, rx); return n ? `app/js/rules.js:${n}` : 'app/js/rules.js:?'; };
export const dU = (id) => { const n = lnOf(DL, new RegExp(`^\\s*${id}: u\\(\\{`)) || lnOf(DL, new RegExp(`['"]${id}['"]`)); return n ? `app/js/data.js:${n}` : 'app/js/data.js:?'; };
export const dI = (k) => { const n = lnOf(DL, new RegExp(`^\\s*${k}: \\{`)); return n ? `app/js/data.js:${n}` : 'app/js/data.js:?'; };
const srcCache = {};
export const bk = (file, rx) => { const L = srcCache[file] ||= fs.readFileSync(ROOT + file, 'utf8').split('\n'); return lnOf(L, rx); };
export function add(cls, metodo, loc, nota) {
  const n = ++counts[cb.pre]; const r = { libro: cb.libro, id: `${cb.pre}-${String(n).padStart(3, '0')}`, cls, metodo, loc, nota }; rows.push(r);
  fs.appendFileSync(OUT, [r.libro, r.id, r.cls, r.metodo, r.loc, r.nota].map(esc).join('\t') + '\n'); return r;
}
// chk: fn() devuelve true (OK) o una cadena (discrepancia). fix: texto de la corrección hecha en v896 (la fila pasa a DEFECTO si ahora pasa)
export function chk(nota, fn, loc, fix = null, metodo = 'ejecutado') {
  resetDice(); let r; try { r = fn(); } catch (e) { r = 'excepción: ' + String(e.message || e).slice(0, 200); } resetDice();
  if (r === true) return add(fix ? 'DEFECTO' : 'OK', metodo, loc, (fix ? `CORREGIDO v896 (${fix}): ` : '') + nota);
  return add('DEFECTO_ABIERTO', metodo, loc, nota + ' => ' + r);
}
export const eqr = (got, want, what = '') => (JSON.stringify(got) === JSON.stringify(want) ? true : `${what} motor=${JSON.stringify(got)} libro=${JSON.stringify(want)}`);
export const assert = (c, m) => (c ? true : m);
export const mk = (type, n, o = {}) => ({ type, models: n, items: [], opts: [], reg: null, ...o });
export const iss = (arr, lim = 2000) => DATA.armyIssues(arr, lim, 'open', 'grand');
export const has = (lst, rx) => lst.some((x) => rx.test(x));
export function duel(wT, wX, lT, lX, o = {}) {
  const p = pair(wT, wX, lT, lX, o); resetDice(); if (o.dice != null) diceAll(o.dice); if (o.q) dice(o.q);
  const ev = fight(p.s); const wn = p.w.name, ln = p.l.name;
  const bw = blows(ev, wn), bl = blows(ev, ln);
  return { ...p, ev, bw, bl, m: msgs(ev) };
}
export const sumB = (b, k) => b.reduce((t, x) => t + x[k], 0);
export function optCost(id, oid, n = null) { n ??= Math.max(1, UN[id].min || 1); return cost(id, n, { opts: [oid] }) - cost(id, n); }
export const optExists = (id, oid) => (UN[id].opts || []).some((o) => o.id === oid);
// perfil de ataque en combate (partida real con el portador trabado a un enemigo)
export const aprof = (type, opts = [], items = [], o = {}) => { const foe = o.foe || 'orc_boyz'; const s = game([{ type, models: o.n ?? (UN[type].min > 1 ? UN[type].min : 1), opts, items, ...(o.x || {}) }], [{ type: foe, models: 5 }], { f: [UN[type].faction === 'merc' ? 'empire' : UN[type].faction, UN[foe].faction], phase: 'combat' }); const a = U(s, type, 0), e = U(s, foe, 1); put(a, 36, 40); put(e, 36, 24, Math.PI / 2); engage(s, a, e); cur(s); return { s, a, e, P: R.attackProfile(a, e) }; };
export const mkFoe = (id, base, patch) => { if (!UN[id]) UN[id] = { ...UN[base], id, sr: [...UN[base].sr], ...patch }; return id; };
export const rowsOf = () => rows;
