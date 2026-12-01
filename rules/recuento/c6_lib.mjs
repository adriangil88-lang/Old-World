// v898 — Fase C6: infraestructura del recuento ciego de aj_dwarfs2 / aj_empire2 / aj_highelves.
// Salida propia C6_OUT (por omisión rules/recuento/c6_veredictos.tsv). Cada veredicto se AÑADE al TSV en cuanto se emite (appendFileSync); begin() solo escribe la cabecera si el fichero no existe o C6_RESET=1.
import fs from 'node:fs';
export * from './c4_lib.mjs';
import { R, DATA, UN, eff, cur, statsRow, bk, resetDice } from './c4_lib.mjs';
import { DL as DL5, RL as RL5, AL as AL5 } from './c3_lib.mjs';
const ln5 = (L, rx) => { for (let i = 0; i < L.length; i++) if (rx.test(L[i])) return i + 1; return 0; };
// v898: dl/rl buscan el patrón primero en el fichero indicado y, si no está, en el otro (data.js ↔ rules.js ↔ ai.js): la fila cita siempre un file:line real
const where5 = (rx, order) => { for (const [f, L] of order) { const n = ln5(L, rx); if (n) return `app/js/${f}:${n}`; } return null; };
export const dl = (rx) => where5(rx, [['data.js', DL5], ['rules.js', RL5], ['ai.js', AL5]]) || 'app/js/data.js:?';
export const rl = (rx) => where5(rx, [['rules.js', RL5], ['data.js', DL5], ['ai.js', AL5]]) || 'app/js/rules.js:?';

// v898: unidades generadas por código (p. ej. el Ungor de cada Manada Primigenia: UNITS[id + '_u'] = u({...})) citan la línea de la plantilla que las crea
const dU0 = (id) => { const n = ln5(DL5, new RegExp(`^\\s*${id}: u\\(\\{`)) || ln5(DL5, new RegExp(`['"]${id}['"]`)); return n ? `app/js/data.js:${n}` : null; };
export const dU = (id) => dU0(id) || (/^bm_warherd.*_u$/.test(id) ? where5(/UNITS\[id \+ '_u'\] = u\(\{ id: id \+ '_u'/, [['data.js', DL5]]) : null) || 'app/js/data.js:?';
const ROOT = new URL('../../', import.meta.url).pathname;
export const OUT = process.env.C6_OUT || new URL('./c6_veredictos.tsv', import.meta.url).pathname;
export const rows = []; const counts = {}; let cb = { libro: '', pre: '', file: '' };
const HEAD = 'id\tlibro\tpagina_linea\tclausula\tveredicto\tfile:line\tmetodo\tnota\n';
export const begin = () => { if (process.env.C6_RESET === '1' || !fs.existsSync(OUT)) fs.writeFileSync(OUT, HEAD); rows.length = 0; for (const k of Object.keys(counts)) counts[k] = 0; };
export const setBook5 = (libro, pre, file) => { cb = { libro, pre, file }; counts[pre] = counts[pre] || 0; };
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
// c5: clausula (texto de la cláusula), src (referencia de fuente), fn() → true | cadena de discrepancia; fix: texto de la corrección hecha en v898 (la fila pasa a DEFECTO)
export function c5(clausula, src, fn, loc, fix = null, nota = '') {
  resetDice(); let r; try { r = fn(); } catch (e) { r = 'excepción: ' + String(e.stack || e).split('\n').slice(0, 2).join(' ').slice(0, 260); } resetDice();
  if (r === true) return add5(fix ? 'DEFECTO' : 'OK', 'ejecutado', src, clausula, loc, (fix ? (/^CORREGIDO/.test(fix) ? 'CORREGIDO v898. ' : `CORREGIDO v898 (${fix}). `) : '') + nota);
  return add5('DEFECTO_ABIERTO', 'ejecutado', src, clausula, loc, nota + ' => ' + r);
}
export const na5 = (clausula, src, nota) => add5('NA', 'leído', src, clausula, '—', nota);
export const sf5 = (clausula, src, nota, loc = '—') => add5('SIN_FUENTE', 'leído', src, clausula, loc, nota);
export const ctx = () => cb;
