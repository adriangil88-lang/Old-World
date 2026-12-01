// v895 — Fase C3b: infraestructura. Cada veredicto se AÑADE a rules/recuento/c3c_veredictos.tsv en cuanto se emite (appendFileSync).
import fs from 'node:fs';
import { R, DATA, find, DL, RL, AL } from './c3_lib.mjs';
import { game, U, cur, ok, eq, dice, diceAll, resetDice, engage, charged, fight, blows, msgs, put, all, join, asks, shotOf, GEOM } from '../verif/auto/behavior/lib3.mjs';
import { pair, resolve, wsl, prof, saveThr, castThr, caster, moveStart, strategy, withSr, by, D as DD } from '../verif/auto/behavior/lib3.mjs';
export { R, DATA, game, U, cur, ok, eq, dice, diceAll, resetDice, engage, charged, fight, blows, msgs, put, all, join, asks, shotOf, GEOM, pair, resolve, wsl, prof, saveThr, castThr, caster, moveStart, strategy, withSr, by, DL, RL, AL, find };
export const UN = DATA.UNITS;
const ROOT = new URL('../../', import.meta.url).pathname;
export const OUT = process.env.C3C_OUT || new URL('./c3c_veredictos.tsv', import.meta.url).pathname; // las exploraciones usan C3C_OUT (scratch) para no pisar el TSV oficial
export const rows = []; const counts = {}; let cb = { libro: '', pre: '' };
export const setBook = (libro, pre) => { cb = { libro, pre }; counts[pre] = counts[pre] || 0; };
export const begin = () => fs.writeFileSync(OUT, 'libro\tid\tclase\tmetodo\tfile:line\tnota\n');
const esc = (s) => String(s).replace(/[\t\n\r]+/g, ' ');
const lnOf = (L, rx) => { for (let i = 0; i < L.length; i++) if (rx.test(L[i])) return i + 1; return 0; };
export const dl = (rx) => { const n = lnOf(DL, rx); return n ? `app/js/data.js:${n}` : 'app/js/data.js:?'; };
export const rl = (rx) => { const n = lnOf(RL, rx); return n ? `app/js/rules.js:${n}` : 'app/js/rules.js:?'; };
const srcCache = {};
export const bk = (file, rx) => { const L = srcCache[file] ||= fs.readFileSync(ROOT + file, 'utf8').split('\n'); return lnOf(L, rx); };
export function add(cls, metodo, loc, nota) {
  const n = ++counts[cb.pre]; const r = { libro: cb.libro, id: `${cb.pre}-${String(n).padStart(3, '0')}`, cls, metodo, loc, nota }; rows.push(r);
  fs.appendFileSync(OUT, [r.libro, r.id, r.cls, r.metodo, r.loc, r.nota].map(esc).join('\t') + '\n'); return r;
}
// chk: fn() devuelve true (OK) o una cadena (discrepancia). fix: texto de la corrección hecha en v895 (la fila pasa a DEFECTO corregido si ahora pasa)
export function chk(nota, fn, loc, fix = null, metodo = 'ejecutado') {
  resetDice(); let r; try { r = fn(); } catch (e) { r = 'excepción: ' + String(e.message || e).slice(0, 160); } resetDice();
  if (r === true) return add(fix ? 'DEFECTO' : 'OK', metodo, loc, (fix ? `CORREGIDO v895 (${fix}): ` : '') + nota);
  return add('DEFECTO_ABIERTO', metodo, loc, nota + ' => ' + r);
}
export const eqr = (got, want, what = '') => (JSON.stringify(got) === JSON.stringify(want) ? true : `${what} motor=${JSON.stringify(got)} libro=${JSON.stringify(want)}`);
export const assert = (c, m) => (c ? true : m);
// resultado de un combate completo: devuelve { s, w, l, ev, bw (golpes del w), bl (golpes del l), ord (orden de los golpes) }
export function duel(wT, wX, lT, lX, o = {}) {
  const p = pair(wT, wX, lT, lX, o); resetDice(); if (o.dice != null) diceAll(o.dice); if (o.q) dice(o.q);
  const ev = fight(p.s); const wn = p.w.name, ln = p.l.name;
  const bw = blows(ev, wn), bl = blows(ev, ln); const ord = ev.map((e) => e.msg).filter((m) => / golpea a /.test(m)).map((m) => m.split(' golpea a ')[0]);
  return { ...p, ev, bw, bl, ord, m: msgs(ev) };
}
export const sumB = (b, k) => b.reduce((t, x) => t + x[k], 0);
export function writeSummary() { const t = {}; for (const r of rows) { t[r.libro] = t[r.libro] || {}; t[r.libro][r.clase || r.cls] = (t[r.libro][r.cls] || 0) + 1; t[r.libro].total = (t[r.libro].total || 0) + 1; } return t; }
