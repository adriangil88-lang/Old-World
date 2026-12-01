// v901 — Fase C8: infraestructura PROPIA (estado, salida y funciones independientes de c6_lib: así la prueba 254 puede convivir con la 253 en el mismo proceso sin compartir `rows`).
// Salida propia C8_OUT (por omisión rules/recuento/c8_veredictos.tsv); nunca escribe en otro TSV. Cada veredicto se AÑADE al TSV en cuanto se emite (appendFileSync); begin() escribe la cabecera si no existe el fichero o con C8_RESET=1.
import fs from 'node:fs';
import { R, DATA, UN, game, U, put, engage, cur, fight, blows, msgs, pair, resetDice, diceAll, dice, join, mk, iss, eff, cost, charged, asks, ok, eq, by, withoutSr, castThr, caster, aprof, optCost, statsRow, resolve, wsl, prof, saveThr, shotOf, all, GEOM, eqr, optExists, has, sumB, duel, strategy, moveStart, withSr } from './c4_lib.mjs';
import { DL as DL5, RL as RL5, AL as AL5 } from './c3_lib.mjs';
export { R, DATA, UN, game, U, put, engage, cur, fight, blows, msgs, pair, resetDice, diceAll, dice, join, mk, iss, eff, cost, charged, asks, ok, eq, by, withoutSr, castThr, caster, aprof, optCost, statsRow, resolve, wsl, prof, saveThr, shotOf, all, GEOM, eqr, optExists, has, sumB, duel, strategy, moveStart, withSr };
const ROOT = new URL('../../', import.meta.url).pathname;
export const OUT = process.env.C8_OUT || new URL('./c8_veredictos.tsv', import.meta.url).pathname;
// GUARDA: solo se puede escribir en ficheros c7_*.tsv o en /tmp (tests); jamás en otro c*_veredictos.tsv
if (/\/c(?!8)[0-9a-z]*_veredictos\.tsv$/.test(OUT) || /\/(aj_|core_|faq_|b[0-9])[^/]*\.tsv$/.test(OUT)) throw new Error('C8: la salida apunta a otro TSV: ' + OUT);
if (!/\/(c8_[^/]*\.tsv|c8_[^/]*)$/.test(OUT)) throw new Error('C8: salida inesperada ' + OUT);
export const rows = []; const counts = {}; let cb = { libro: '', pre: '', file: '' };
const HEAD = 'id\tlibro\tfuente\tclausula\tveredicto\tfile:line\tmetodo\tnota\n';
export const begin = () => { if (process.env.C8_RESET === '1' || !fs.existsSync(OUT)) fs.writeFileSync(OUT, HEAD); rows.length = 0; for (const k of Object.keys(counts)) counts[k] = 0; };
export const setBook5 = (libro, pre, file) => { cb = { libro, pre, file }; counts[pre] = counts[pre] || 0; };
const ln5 = (L, rx) => { for (let i = 0; i < L.length; i++) if (rx.test(L[i])) return i + 1; return 0; };
const where5 = (rx, order) => { for (const [f, L] of order) { const n = ln5(L, rx); if (n) return `app/js/${f}:${n}`; } return null; };
export const dl = (rx) => where5(rx, [['data.js', DL5], ['rules.js', RL5], ['ai.js', AL5]]) || 'app/js/data.js:?';
export const rl = (rx) => where5(rx, [['rules.js', RL5], ['data.js', DL5], ['ai.js', AL5]]) || 'app/js/rules.js:?';
export const dU = (id) => { const n = ln5(DL5, new RegExp(`^\\s*${id}: u\\(\\{`)) || ln5(DL5, new RegExp(`['"]${id}['"]`)); return n ? `app/js/data.js:${n}` : 'app/js/data.js:?'; };
const esc = (s) => String(s).replace(/[\t\n\r]+/g, ' ');
const srcCache = {};
const srcLines = (f) => (srcCache[f] ||= fs.readFileSync(ROOT + f, 'utf8').split('\n'));
export const bl = (rx, from = 0) => { const L = srcLines(cb.file); for (let i = from; i < L.length; i++) if (rx.test(L[i])) return i + 1; for (let i = from; i < L.length; i++) if (rx.test(L[i].replace(/\s+/g, ' ').trim())) return i + 1; for (const w of [2, 3, 4]) for (let i = from; i < L.length - w + 1; i++) if (rx.test(L.slice(i, i + w).join(' ').replace(/\s+/g, ' ').trim())) return i + 1; return 0; }; // 2.º intento con espacios colapsados (el texto del PDF alinea columnas con muchos espacios)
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
  if (r === true) return add5(fix ? 'DEFECTO' : 'OK', 'ejecutado', src, clausula, loc, (fix ? `CORREGIDO v901 (${fix}). ` : '') + nota);
  return add5('DEFECTO_ABIERTO', 'ejecutado', src, clausula, loc, nota + ' => ' + r);
}
export const na5 = (clausula, src, nota) => add5('NA', 'leído', src, clausula, '—', nota);
// ---- ayudantes de la Fase C8
// ejecuta f(c) sobre copias del estado confirmando cada aviso/tabla con OK (como la interfaz); devuelve los avisos en orden
export function ackRun(s, f, p = [0, 1]) {
  const needs = []; const ans = {};
  for (let k = 0; k < 400; k++) {
    const c = structuredClone(s); c.ans = { ...ans }; c.askMode = { ack: Object.fromEntries(p.map((x) => [x, true])) };
    try { const r = f(c); c.askMode = null; c.ans = null; return { r, s: c, needs }; } catch (e) { if (!e.need) throw e; needs.push(e.need); ans[e.need.k] = e.need.dflt ?? e.need.opts?.[0]?.[0] ?? 'ok'; }
  }
  throw new Error('demasiados avisos');
}
export const HE = { f: ['he', 'orcs'], lists: ['grand', 'grand'] };
export const sf5 = (clausula, src, nota, loc = '—') => add5('SIN_FUENTE', 'leído', src, clausula, loc, nota);
// referencia de fuente por texto literal (espacios = \s+); tolera \f y columnas
export const S = (str, from = 0) => srcRef(new RegExp(String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/['’]/g, '.').replace(/ +/g, '\\s+')), from);
export const SIn = (file, str) => srcRefIn(file, new RegExp(String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/['’]/g, '.').replace(/ +/g, '\\s+')));
