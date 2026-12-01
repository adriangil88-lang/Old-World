// v899 — Fase C6b: infraestructura PROPIA (estado, salida y funciones independientes de c6_lib: así la prueba 254 puede convivir con la 253 en el mismo proceso sin compartir `rows`).
// Salida propia C6B_OUT (por omisión rules/recuento/c6b_veredictos.tsv); nunca escribe en otro TSV. Cada veredicto se AÑADE al TSV en cuanto se emite (appendFileSync); begin() escribe la cabecera si no existe el fichero o con C6B_RESET=1.
import fs from 'node:fs';
import { R, DATA, UN, game, U, put, engage, cur, fight, blows, msgs, pair, resetDice, diceAll, dice, join, mk, iss, eff, cost, charged, asks, ok, eq, by, withoutSr, castThr, caster, aprof, optCost, statsRow, resolve, wsl, prof, saveThr, shotOf, all, GEOM } from './c4_lib.mjs';
import { DL as DL5, RL as RL5, AL as AL5 } from './c3_lib.mjs';
export { R, DATA, UN, game, U, put, engage, cur, fight, blows, msgs, pair, resetDice, diceAll, dice, join, mk, iss, eff, cost, charged, asks, ok, eq, by, withoutSr, castThr, caster, aprof, optCost, statsRow, resolve, wsl, prof, saveThr, shotOf, all, GEOM };
const ROOT = new URL('../../', import.meta.url).pathname;
export const OUT = process.env.C6B_OUT || new URL('./c6b_veredictos.tsv', import.meta.url).pathname;
if (!/\/(c6b_[^/]*|c6b_[^/]*\.tsv)$/.test(OUT) && !process.env.C6B_OUT) throw new Error('C6b: salida inesperada ' + OUT);
if (/\/c([0-9]+|[0-9]+[a-z])_veredictos\.tsv$/.test(OUT) && !/c6b_veredictos/.test(OUT)) throw new Error('C6b: la salida apunta a otro TSV: ' + OUT);
export const rows = []; const counts = {}; let cb = { libro: '', pre: '', file: '' };
const HEAD = 'id\tlibro\tfuente\tclausula\tveredicto\tfile:line\tmetodo\tnota\n';
export const begin = () => { if (process.env.C6B_RESET === '1' || !fs.existsSync(OUT)) fs.writeFileSync(OUT, HEAD); rows.length = 0; for (const k of Object.keys(counts)) counts[k] = 0; };
export const setBook5 = (libro, pre, file) => { cb = { libro, pre, file }; counts[pre] = counts[pre] || 0; };
const ln5 = (L, rx) => { for (let i = 0; i < L.length; i++) if (rx.test(L[i])) return i + 1; return 0; };
const where5 = (rx, order) => { for (const [f, L] of order) { const n = ln5(L, rx); if (n) return `app/js/${f}:${n}`; } return null; };
export const dl = (rx) => where5(rx, [['data.js', DL5], ['rules.js', RL5], ['ai.js', AL5]]) || 'app/js/data.js:?';
export const rl = (rx) => where5(rx, [['rules.js', RL5], ['data.js', DL5], ['ai.js', AL5]]) || 'app/js/rules.js:?';
export const dU = (id) => { const n = ln5(DL5, new RegExp(`^\\s*${id}: u\\(\\{`)) || ln5(DL5, new RegExp(`['"]${id}['"]`)); return n ? `app/js/data.js:${n}` : 'app/js/data.js:?'; };
const esc = (s) => String(s).replace(/[\t\n\r]+/g, ' ');
const srcCache = {};
const srcLines = (f) => (srcCache[f] ||= fs.readFileSync(ROOT + f, 'utf8').split('\n'));
export const bl = (rx, from = 0) => { const L = srcLines(cb.file); for (let i = from; i < L.length; i++) if (rx.test(L[i])) return i + 1; return 0; };
export const pageOf = (ln) => { const L = srcLines(cb.file); let p = 1; for (let i = 0; i < Math.min(ln, L.length); i++) if (L[i].includes('\f')) p++; return p; };
export const srcRef = (rx, from = 0) => { const n = typeof rx === 'number' ? rx : bl(rx, from); return n ? `pdf p.${pageOf(n)}, txt:${n}` : 'txt:?'; };
export const srcRefIn = (file, rx) => { const old = cb.file; cb.file = file; try { return srcRef(rx) + ' [' + file.split('/').pop() + ']'; } finally { cb.file = old; } };
export function add5(cls, metodo, src, clausula, loc, nota) {
  const n = ++counts[cb.pre]; const r = { id: `${cb.pre}-${String(n).padStart(3, '0')}`, libro: cb.libro, src, clausula, cls, loc, metodo, nota }; rows.push(r);
  fs.appendFileSync(OUT, [r.id, r.libro, r.src, r.clausula, r.cls, r.loc, r.metodo, r.nota].map(esc).join('\t') + '\n'); return r;
}
// c5: fn() → true | cadena de discrepancia; fix: texto de la corrección hecha en v899 (la fila pasa a DEFECTO si la sonda pasa; DEFECTO_ABIERTO si falla)
export function c5(clausula, src, fn, loc, fix = null, nota = '') {
  resetDice(); let r; try { r = fn(); } catch (e) { r = 'excepción: ' + String(e.stack || e).split('\n').slice(0, 2).join(' ').slice(0, 260); } resetDice();
  if (r === true) return add5(fix ? 'DEFECTO' : 'OK', 'ejecutado', src, clausula, loc, (fix ? `CORREGIDO v899 (${fix}). ` : '') + nota);
  return add5('DEFECTO_ABIERTO', 'ejecutado', src, clausula, loc, nota + ' => ' + r);
}
export const na5 = (clausula, src, nota) => add5('NA', 'leído', src, clausula, '—', nota);
